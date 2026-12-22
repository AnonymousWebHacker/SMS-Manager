<?php

namespace Modules\SmsManager;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

final class Retention
{
    public const COUNTS = [100, 500, 1000, 5000];

    public const DAYS = [0, 7, 30, 90, 180];

    private const TABLE = 'sms_manager_retention';

    private const MESSAGES = 'sms_manager_messages';

    private const LEDGER = 'sms_manager_invoice_dedup';

    private const ZONE = 'America/Lima';

    public function settings(): array
    {
        $row = DB::table(self::TABLE)->where('id', 1)->first();

        return ['max_messages' => (int) $row->max_messages, 'max_days' => $row->max_days === null ? null : (int) $row->max_days];
    }

    public function configure(int $count, ?int $days): array
    {
        if (! in_array($count, self::COUNTS, true) || ($days !== null && ! in_array($days, self::DAYS, true))) {
            throw new \InvalidArgumentException('Invalid SMS retention policy');
        }
        DB::table(self::TABLE)->where('id', 1)->update(['max_messages' => $count, 'max_days' => $days ?: null]);

        return $this->settings();
    }

    /**
     * Reserve a permanent invoice notification key and its message in one transaction.
     * This key remains after the bounded history row is deleted.
     */
    public function enqueueInvoice(array $message): void
    {
        DB::transaction(function () use ($message): void {
            if (DB::table(self::LEDGER)->insertOrIgnore(['dedup' => $message['dedup']])) {
                DB::table(self::MESSAGES)->insertOrIgnore($message);
            }
        });
    }

    /**
     * Run once per Lima day. The cap is an upper target, not permission to
     * delete active messages. The newest 24 hours and pending delivery checks
     * remain available even when the cap is exceeded.
     */
    public function pruneDue(): int
    {
        $now = CarbonImmutable::now(self::ZONE);

        return DB::transaction(function () use ($now): int {
            $policy = DB::table(self::TABLE)->where('id', 1)->lockForUpdate()->first();
            $today = $now->toDateString();
            if ($policy->last_pruned_on !== null && $policy->last_pruned_on >= $today) {
                return 0;
            }
            $cap = (int) $policy->max_messages;
            $age = $policy->max_days === null ? null : (int) $policy->max_days;
            // The Nth newest row anchors the cap across the entire visible history.
            $anchor = DB::table(self::MESSAGES)->orderByDesc('id')->offset($cap - 1)->value('id');
            $threshold = $age ? $now->subDays($age)->timestamp : null;
            $deleted = 0;
            if ($anchor !== null || $threshold !== null) {
                $grace = $now->subDay()->timestamp;
                $eligible = DB::table(self::MESSAGES)
                    ->whereIn('state', ['failed', 'delivered', 'sent'])
                    ->where('scheduled_at', '<', $grace)
                    ->where('local_day', '<', $today)
                    ->where(fn ($q) => $q->whereNull('claimed_at')->orWhere('claimed_at', '<', $grace))
                    // For sent messages, only the receipt window's expiry finalizes them.
                    ->where(fn ($q) => $q->where('state', '!=', 'sent')->orWhereNotNull('claimed_at'))
                    ->where(fn ($q) => $q->where('checked_at', '<', $grace)->orWhere('state', 'sent'))
                    ->where(function ($q) use ($anchor, $threshold): void {
                        if ($anchor !== null) {
                            $q->where('id', '<', $anchor);
                        }
                        if ($threshold !== null) {
                            $anchor !== null ? $q->orWhere('scheduled_at', '<', $threshold) : $q->where('scheduled_at', '<', $threshold);
                        }
                    });

                while (($rows = (clone $eligible)->orderBy('id')->limit(500)->get(['id', 'kind', 'dedup']))->isNotEmpty()) {
                    // Also cover a row that may have been queued by an older worker
                    // after the migration's initial ledger snapshot was taken.
                    $keys = $rows->where('kind', 'invoice')->map(fn ($row) => ['dedup' => $row->dedup])->values()->all();
                    if ($keys) {
                        DB::table(self::LEDGER)->insertOrIgnore($keys);
                    }
                    // Match the enqueue lock order (ledger first, history second)
                    // and recheck eligibility if a concurrent receipt changed state.
                    $deleted += (clone $eligible)->whereIn('id', $rows->pluck('id'))->delete();
                }
            }

            DB::table(self::TABLE)->where('id', 1)->update(['last_pruned_on' => $today]);

            return $deleted;
        });
    }
}
