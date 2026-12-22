<?php

namespace Modules\SmsManager;

use Illuminate\Console\Command;

final class BackfillRecipients extends Command
{
    protected $signature = 'sms-manager:backfill-recipients';

    protected $description = 'Recover exact destinations for up to 25 recent tracked outbound SMS (no sends)';

    public function handle(RecipientBackfill $backfill): int
    {
        $counts = $backfill->run();
        $this->info("Examined: {$counts['examined']}; filled: {$counts['filled']}; skipped: {$counts['skipped']}");

        return self::SUCCESS;
    }
}
