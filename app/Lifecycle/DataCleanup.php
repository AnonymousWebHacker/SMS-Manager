<?php

namespace Modules\SmsManager\Lifecycle;

use InvoiceShelf\Modules\Contracts\DataCleanup as Cleanup;

final class DataCleanup implements Cleanup
{
    public function cleanup(): void
    {
        // All persistent module data belongs to reversible migrations.
    }
}
