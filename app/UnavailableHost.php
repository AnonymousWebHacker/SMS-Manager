<?php

namespace Modules\SmsManager;

/** Until Saldar provides eligibility, consent and short links, fail closed. */
final class UnavailableHost implements Host
{
    public function due(int $companyId, string $date): iterable
    {
        return [];
    }

    public function pending(int $companyId, int $invoiceId): ?Invoice
    {
        return null;
    }
}
