<?php

namespace Modules\SmsManager;

use Carbon\CarbonImmutable;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;
use Throwable;

final class Queue
{
    private const MESSAGES = 'sms_manager_messages';

    private const SETTINGS = 'sms_manager_settings';

    private const ZONE = 'America/Lima';

    public function __construct(private Host $host, private Gateway $gateway, private Encrypter $cipher) {}

    public function settings(int $company): array
    {
        $row = DB::table(self::SETTINGS)->where('company_id', $company)->first();

        return $row ? ['enabled' => (bool) $row->enabled, 'invoice_time' => $row->invoice_time, 'reminder_time' => $row->reminder_time, 'days' => json_decode($row->days, true)] : ['enabled' => false, 'invoice_time' => '09:00', 'reminder_time' => '10:00', 'days' => []];
    }

    public function configure(int $company, array $data): void
    {
        $data['days'] = json_encode(array_map('intval', $data['days']));
        DB::table(self::SETTINGS)->upsert([['company_id' => $company] + $data], ['company_id']);
    }

    /** Called after the issue transaction commits. */
    public function issued(int $company, int $invoice): void
    {
        $settings = $this->settings($company);
        if (! $settings['enabled']) {
            return;
        }
        $record = $this->host->pending($company, $invoice);
        if (! $record || $record->companyId !== $company || $record->id !== $invoice) {
            return;
        }
        $now = CarbonImmutable::now(self::ZONE);
        $at = $now->setTimeFromTimeString($settings['invoice_time']);
        $this->enqueue($company, $invoice, $at->lessThan($now->startOfMinute()) ? $at->addDay() : $at, null);
    }

    private function enqueue(int $company, int $invoice, CarbonImmutable $when, ?int $offset): void
    {
        $kind = $offset === null ? 'invoice' : 'reminder';
        $day = $when->toDateString();
        $message = [
            'company_id' => $company, 'invoice_id' => $invoice, 'kind' => $kind, 'local_day' => $day, 'scheduled_at' => $when->timestamp,
            'offset_days' => $offset, 'dedup' => "$company:$invoice:$kind".($offset === null ? '' : ":$day")];
        if ($offset === null) {
            app(Retention::class)->enqueueInvoice($message);
        } else {
            DB::table(self::MESSAGES)->insertOrIgnore($message);
        }
    }

    public function tick(): void
    {
        $now = CarbonImmutable::now(self::ZONE);
        foreach (DB::table(self::SETTINGS)->where('enabled', true)->lazyById(100, 'company_id') as $row) {
            $at = $now->setTimeFromTimeString($row->reminder_time);
            if ($now->lt($at)) {
                continue;
            }
            foreach (json_decode($row->days, true) as $offset) {
                foreach ($this->host->due($row->company_id, $now->subDays($offset)->toDateString()) as $invoice) {
                    $this->enqueue($row->company_id, $invoice, $at, $offset);
                }
            }
        }
        $this->dispatch();
        $this->receipts();
    }

    private function dispatch(): void
    {
        $now = CarbonImmutable::now(self::ZONE);
        $due = DB::table(self::MESSAGES)->where('state', 'pending')->whereNull('claimed_at')->where('scheduled_at', '<=', $now->timestamp);
        foreach ($due->orderBy('id')->limit(50)->get() as $row) {
            $query = DB::table(self::MESSAGES)->where('id', $row->id);
            if (! (clone $query)->whereNull('claimed_at')->update(['claimed_at' => $now->timestamp])) {
                continue;
            }
            try {
                $s = $this->settings($row->company_id);
                $reminder = $row->kind === 'reminder';
                $invoice = $this->host->pending($row->company_id, $row->invoice_id);
                if (! $s['enabled'] || ! $invoice || $invoice->companyId !== $row->company_id || $invoice->id !== $row->invoice_id
                || $row->local_day !== $now->toDateString()
                || ($reminder && (! in_array($row->offset_days, $s['days'], true) || $invoice->due !== $now->subDays($row->offset_days)->toDateString()))
                || ! filter_var($invoice->link, FILTER_VALIDATE_URL) || parse_url($invoice->link, PHP_URL_SCHEME) !== 'https') {
                    $this->fail($query, 'Aviso no enviado: la factura, configuración o fecha ya no era elegible.');

                    continue;
                }
                $this->deliver($row->id, $invoice->phone, $invoice->text($reminder, $row->offset_days === null ? null : (int) $row->offset_days));
            } catch (Throwable) {
                $this->fail($query, 'No se pudo preparar el aviso.');
            }
        }
    }

    public function test(string $phone, string $key, ?string $template = null): void
    {
        if (! preg_match('/^\+[1-9]\d{7,14}$/D', $phone)) {
            throw new \DomainException;
        }
        $text = Invoice::sample($template ?? 'invoice');
        $now = CarbonImmutable::now(self::ZONE);
        $dedup = 'test:'.$key;
        if (! DB::table(self::MESSAGES)->insertOrIgnore(['kind' => 'test', 'dedup' => $dedup, 'local_day' => $now->toDateString(), 'scheduled_at' => $now->timestamp, 'claimed_at' => $now->timestamp])) {
            return;
        }
        $this->deliver(DB::table(self::MESSAGES)->where('dedup', $dedup)->value('id'), $phone, $text, manualTest: true);
    }

    private function deliver(int $id, #[\SensitiveParameter] string $phone, string $text, bool $manualTest = false): void
    {
        $query = DB::table(self::MESSAGES)->where('id', $id);
        try {
            if (! preg_match('/^\+[1-9]\d{7,14}$/D', $phone) || (! $manualTest && ! in_array($phone, config('smsmanager.test_numbers', []), true))) {
                $this->fail($query, 'Número inválido o no autorizado para el piloto.');

                return;
            }
            // Snapshot the exact valid destination before any outbound attempt.
            // If encryption or its database write fails, never call the gateway.
            if (! $query->update(['encrypted_recipient' => $this->cipher->encrypt($phone, false), 'encrypted_message' => $this->cipher->encrypt($text, false)])) {
                throw new \RuntimeException('Could not record SMS recipient');
            }
            $result = $this->gateway->send($phone, $text);
        } catch (Throwable) {
            $this->fail($query, 'No se pudo completar la solicitud de envío al gateway.');

            return;
        }
        $query->update(['remote_id' => $result['id'], 'binding' => $result['binding'], 'state' => $result['state'], 'checked_at' => time(), 'encrypted_failure' => $result['state'] === 'failed' ? $this->cipher->encrypt($result['reason'] ?? 'El gateway informó un fallo sin indicar el motivo.', false) : null]);
    }

    private function fail($query, string $reason): void
    {
        $query->update(['state' => 'failed', 'encrypted_failure' => $this->cipher->encrypt($reason, false)]);
    }

    private function receipts(): void
    {
        $now = time();
        $base = DB::table(self::MESSAGES)->whereIn('state', ['pending', 'sent']);
        (clone $base)->whereNull('remote_id')->where('claimed_at', '<', $now - 600)->update(['state' => 'failed', 'encrypted_failure' => $this->cipher->encrypt('No se obtuvo confirmación del gateway.', false)]);
        foreach ($base->whereNotNull('remote_id')->where('checked_at', '<=', $now - 60)->where('claimed_at', '>=', $now - 86400)->orderBy('checked_at')->limit(50)->get() as $row) {
            $query = DB::table(self::MESSAGES)->where('id', $row->id)->where('state', $row->state);
            $query->update(['checked_at' => $now]);
            try {
                $detail = $this->gateway instanceof SmsGate
                    ? $this->gateway->receiptDetails($row->binding, $row->remote_id)
                    : ['state' => $this->gateway->receipt($row->binding, $row->remote_id)];
                $state = $detail['state'];
            } catch (Throwable) {
                continue;
            }
            if ($state !== 'pending') {
                if ($state === 'failed') {
                    $this->fail($query, $detail['reason'] ?? 'El gateway informó un fallo sin indicar el motivo.');
                } else {
                    $query->update(['state' => $state]);
                }
            }
        }
    }

    public function historyPage(int $page, int $size): array
    {
        if (! in_array($size, [25, 50, 100], true) || $page < 1) {
            throw new \DomainException('Invalid history page');
        }
        $rows = DB::table(self::MESSAGES)->orderByDesc('id')->offset(($page - 1) * $size)->limit($size + 1)
            ->get(['id', 'company_id', 'invoice_id', 'kind', 'scheduled_at', 'state', 'encrypted_recipient', 'encrypted_message', 'encrypted_failure']);
        $data = $rows->take($size)->values()->map(function (object $row): object {
            $row->recipient = $this->decodeRecipient($row->encrypted_recipient);
            $row->message = $this->decodeText($row->encrypted_message);
            $row->failure = $this->decodeText($row->encrypted_failure);
            unset($row->encrypted_recipient, $row->encrypted_message, $row->encrypted_failure);

            return $row;
        })->all();

        return ['data' => $data, 'page' => $page, 'per_page' => $size, 'has_more' => $rows->count() > $size];
    }

    public function history(int $page): array
    {
        return $this->historyPage($page, 25)['data'];
    }

    private function decodeText(#[\SensitiveParameter] ?string $encrypted): ?string
    {
        if ($encrypted === null) {
            return null;
        }

        try {
            $value = $this->cipher->decrypt($encrypted, false);
            return is_string($value) ? $value : null;
        } catch (DecryptException) {
            return null;
        }
    }

    private function decodeRecipient(#[\SensitiveParameter] ?string $encrypted): ?string
    {
        if ($encrypted === null) {
            return null;
        }

        try {
            $phone = $this->cipher->decrypt($encrypted, false);
        } catch (DecryptException) {
            return null;
        }

        return is_string($phone) && preg_match('/^\+[1-9]\d{7,14}$/D', $phone) ? $phone : null;
    }
}
