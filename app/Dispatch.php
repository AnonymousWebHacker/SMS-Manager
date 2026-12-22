<?php

namespace Modules\SmsManager;

use Illuminate\Console\Command;

final class Dispatch extends Command
{
    protected $signature = 'sms-manager:dispatch';

    protected $description = 'Process due Saldar SMS and check delivery reports';

    public function handle(Queue $queue, Retention $retention): int
    {
        $queue->tick();
        $retention->pruneDue();

        return self::SUCCESS;
    }
}
