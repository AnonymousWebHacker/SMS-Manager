<?php

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Modules\SmsManager\Retention;

require __DIR__.'/bootstrap.php';

$r = app(Retention::class);
check($r->settings() === ['max_messages' => 500, 'max_days' => null], 'default retention');
$now = CarbonImmutable::parse('2026-12-22 10:00', 'America/Lima');
CarbonImmutable::setTestNow($now);
$old = $now->subDays(10)->timestamp;
$fresh = $now->subHour()->timestamp;
$add = function (string $key, string $state, array $extra = []) use ($old): void {
    DB::table('sms_manager_messages')->insert($extra + [
        'kind' => 'test', 'dedup' => $key, 'state' => $state,
        'local_day' => '2026-12-12', 'scheduled_at' => $old, 'claimed_at' => $old,
    ]);
};
// Existing old worker row missed by the migration's initial seed.
$add('3:91:invoice', 'delivered', ['kind' => 'invoice', 'company_id' => 3, 'invoice_id' => 91, 'encrypted_recipient' => 'opaque-old']);
$add('old-failed', 'failed');
$add('old-pending', 'pending');
$add('recent-sent', 'sent', ['claimed_at' => $fresh, 'checked_at' => $fresh]);
$add('old-sent', 'sent', ['checked_at' => $fresh]);
$add('recent-failed', 'failed', ['scheduled_at' => $fresh, 'local_day' => '2026-12-22', 'claimed_at' => $fresh]);
$add('recent-delivered', 'delivered', ['checked_at' => $fresh]);
$add('old-delivered', 'delivered');
for ($i = 1; $i <= 100; $i++) {
    $add('extra-'.$i, 'delivered');
}
check($r->configure(100, null) === ['max_messages' => 100, 'max_days' => null], 'valid settings');
check(DB::table('sms_manager_messages')->count() === 108, 'settings save never prunes synchronously');
check($r->pruneDue() === 4, 'daily cap removes only eligible oldest history');
check($r->pruneDue() === 0, 'second invocation same Lima day no cleanup');
foreach (['old-pending', 'recent-sent', 'recent-failed', 'recent-delivered', 'extra-1', 'extra-100'] as $key) {
    check(DB::table('sms_manager_messages')->where('dedup', $key)->exists(), 'protected '.$key);
}
check(DB::table('sms_manager_invoice_dedup')->where('dedup', '3:91:invoice')->exists(), 'legacy invoice ledger key recorded before prune');
check(! DB::table('sms_manager_messages')->where('dedup', '3:91:invoice')->exists(), 'old invoice history including recipient removed');
$message = ['kind' => 'invoice', 'dedup' => '3:91:invoice', 'company_id' => 3, 'invoice_id' => 91, 'local_day' => '2026-12-22', 'scheduled_at' => $fresh];
$r->enqueueInvoice($message);
check(! DB::table('sms_manager_messages')->where('dedup', '3:91:invoice')->exists(), 'replayed invoice cannot produce new send after prune');
$message['dedup'] = '3:92:invoice';
$message['invoice_id'] = 92;
$r->enqueueInvoice($message);
$r->enqueueInvoice($message);
check(DB::table('sms_manager_messages')->where('dedup', '3:92:invoice')->count() === 1, 'atomic invoice queue reservation');
$r->configure(1000, 7);
check($r->pruneDue() === 0, 'new age policy waits for next daily run');
CarbonImmutable::setTestNow($now->addDay());
$aged = $r->pruneDue();
check($aged === 102, 'age policy removes older than seven days even below cap');
check(DB::table('sms_manager_messages')->where('dedup', 'old-pending')->exists(), 'old active pending survives age policy');
check(DB::table('sms_manager_messages')->where('dedup', '3:92:invoice')->exists(), 'new queued invoice survives');
check($r->configure(500, 0)['max_days'] === null, 'zero disables age limit');
foreach ([[25, 7], [500, 1]] as [$count, $days]) {
    try {
        $r->configure($count, $days);
        throw new LogicException('Invalid policy accepted');
    } catch (InvalidArgumentException) {
        check(true, 'invalid policy rejected');
    }
}
CarbonImmutable::setTestNow();
echo "OK retention: no real SMS or data touched\n";
