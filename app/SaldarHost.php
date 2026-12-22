<?php

namespace Modules\SmsManager;

use App\Platform\Modules\Contracts\InvoiceReminderReader;

final readonly class SaldarHost implements Host
{
    public function __construct(private InvoiceReminderReader $reader, private Consents $consents) {}

    public function due(int $companyId, string $date): iterable
    {
        $after = 0;
        while (true) {
            try {
                $page = $this->reader->scan($companyId, $date, $date, $after, 50);
            } catch (\Throwable) {
                return;
            }
            if (! $page) {
                return;
            }
            $allowed = $this->consents->activeFor($companyId, array_column($page, 'customer_id'));
            foreach ($page as $row) {
                $id = $row['invoice_id'] ?? null;
                if (! is_int($id) || $id <= $after) {
                    return;
                }
                $after = $id;
                if (($row['due_date'] ?? null) === $date && $this->eligible($row, $companyId, $id) && isset($allowed[$row['customer_id']])) {
                    yield $id;
                }
            }
        }
    }

    private function eligible(array $row, int $company, int $id): bool
    {
        return ($row['company_id'] ?? null) === $company && ($row['invoice_id'] ?? null) === $id
        && ($row['eligible'] ?? false) === true && is_int($row['customer_id'] ?? null) && $row['customer_id'] > 0
        && is_int($row['due_amount'] ?? null) && $row['due_amount'] > 0;
    }

    public function pending(int $companyId, int $invoiceId): ?Invoice
    {
        try {
            $row = $this->reader->read($companyId, $invoiceId);
            if (! $row || ! $this->eligible($row, $companyId, $invoiceId)) {
                return null;
            }
            $customer = $row['customer_id'];
            $phone = $this->consents->active($companyId, $customer);
            $precision = $row['currency_precision'] ?? null;
            $code = $row['currency_code'] ?? '';
            $date = $row['due_date'] ?? '';
            if (! $phone || ! is_int($precision) || $precision < 0 || $precision > 18 || ! preg_match('/^[A-Z]{3}$/D', $code)
            || ! preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $date, $parts) || ! checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])
            || trim($row['company_name'] ?? '') === '') {
                return null;
            }
            $target = $this->reader->recipient($companyId, $invoiceId, $customer, $phone);
            if (($target['phone'] ?? null) !== $phone || trim($target['name'] ?? '') === ''
            || ! filter_var($target['url'] ?? '', FILTER_VALIDATE_URL) || parse_url($target['url'], PHP_URL_SCHEME) !== 'https'
            || $this->consents->active($companyId, $customer) !== $phone) {
                return null;
            }
            // Format stored minor units without a floating point round trip.
            $digits = str_pad((string) $row['due_amount'], $precision + 1, '0', STR_PAD_LEFT);
            $amount = $precision ? substr_replace($digits, '.', -$precision, 0) : $digits;

            return new Invoice($companyId, $invoiceId, $target['name'], $row['company_name'], $code.' '.$amount, $date, $phone, $target['url']);
        } catch (\Throwable) {
            return null;
        }
    }
}
