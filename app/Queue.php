<?php

namespace Modules\SmsManager;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Throwable;

final class Queue
{
    private const MESSAGES = 'sms_manager_messages';

    private const SETTINGS = 'sms_manager_settings';

    private const ZONE = 'America/Lima';

    public function __construct(private Host $host, private Gateway $gateway) {}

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
        DB::table(self::MESSAGES)->insertOrIgnore([
            'company_id' => $company, 'invoice_id' => $invoice, 'kind' => $kind, 'local_day' => $day, 'scheduled_at' => $when->timestamp,
            'offset_days' => $offset, 'dedup' => "$company:$invoice:$kind".($offset === null ? '' : ":$day")]);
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
                    $query->update(['state' => 'failed']);

                    continue;
                }
                $this->deliver($row->id, $invoice->phone, $invoice->text($reminder, $row->offset_days === null ? null : (int) $row->offset_days));
            } catch (Throwable) {
                $query->update(['state' => 'failed']);
            }
        }
    }

    public function test(string $phone, string $key, ?string $template = null): void
    {
        if (! preg_match('/^\+[1-9]\d{7,14}$/D', $phone)) {
            throw new \DomainException;
        }
        $text = $template === null ? 'Saldar | SMS de prueba.' : Invoice::sample($template);
        $now = CarbonImmutable::now(self::ZONE);
        $dedup = 'test:'.$key;
        if (! DB::table(self::MESSAGES)->insertOrIgnore(['kind' => 'test', 'dedup' => $dedup, 'local_day' => $now->toDateString(), 'scheduled_at' => $now->timestamp, 'claimed_at' => $now->timestamp])) {
            return;
        }
        $this->deliver(DB::table(self::MESSAGES)->where('dedup', $dedup)->value('id'), $phone, $text, manualTest: true);
    }

    private function deliver(int $id, string $phone, string $text, bool $manualTest = false): void
    {
        $query = DB::table(self::MESSAGES)->where('id', $id);
        try {
            if (! preg_match('/^\+[1-9]\d{7,14}$/D', $phone) || (! $manualTest && ! in_array($phone, config('smsmanager.test_numbers', []), true))) {
                throw new \DomainException;
            }
            $result = $this->gateway->send($phone, $text);
        } catch (Throwable) {
            $query->update(['state' => 'failed']);

            return;
        }
        $query->update(['remote_id' => $result['id'], 'binding' => $result['binding'], 'state' => $result['state'], 'checked_at' => time()]);
    }

    private function receipts(): void
    {
        $now = time();
        $base = DB::table(self::MESSAGES)->whereIn('state', ['pending', 'sent']);
        (clone $base)->whereNull('remote_id')->where('claimed_at', '<', $now - 600)->update(['state' => 'failed']);
        foreach ($base->whereNotNull('remote_id')->where('checked_at', '<=', $now - 60)->where('claimed_at', '>=', $now - 86400)->orderBy('checked_at')->limit(50)->get() as $row) {
            $query = DB::table(self::MESSAGES)->where('id', $row->id)->where('state', $row->state);
            $query->update(['checked_at' => $now]);
            try {
                $state = $this->gateway->receipt($row->binding, $row->remote_id);
            } catch (Throwable) {
                continue;
            }
            if ($state !== 'pending') {
                $query->update(['state' => $state]);
            }
        }
    }

    public function historyPage(int $page, int $size): array
    {
        if (! in_array($size, [25, 50, 100], true) || $page < 1) {
            throw new \DomainException('Invalid history page');
        }
        $rows = DB::table(self::MESSAGES)->orderByDesc('id')->offset(($page - 1) * $size)->limit($size + 1)
            ->get(['id', 'company_id', 'invoice_id', 'kind', 'scheduled_at', 'state']);

        return ['data' => $rows->take($size)->values()->all(), 'page' => $page, 'per_page' => $size, 'has_more' => $rows->count() > $size];
    }

    public function history(int $page): array
    {
        return DB::table(self::MESSAGES)->orderByDesc('id')->forPage($page, 25)->get(['id', 'company_id', 'invoice_id', 'kind', 'scheduled_at', 'state'])->all();
    }
}
