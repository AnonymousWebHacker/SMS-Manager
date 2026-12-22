<?php

namespace Modules\SmsManager;

interface Host
{
    /** @return iterable<int> cursor-paged eligible invoice IDs due on the given Lima date */
    public function due(int $companyId, string $date): iterable;

    /** Null if missing, ineligible, cancelled, paid, paused, out of scope or missing consent for this company, customer and number. */
    public function pending(int $companyId, int $invoiceId): ?Invoice;
}
