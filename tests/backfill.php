<?php

use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Illuminate\Support\Facades\DB;
use Modules\SmsManager\RecipientBackfill;
use Modules\SmsManager\SmsGate;

require __DIR__.'/bootstrap.php';
$cipher = app('encrypter');
$binding = '00000000-0000-4000-8000-000000000001';
DB::table('sms_manager_gateway')->insert(['id' => 1, 'secret' => $cipher->encrypt([
    'binding' => $binding, 'device' => 'redmi', 'sim' => 1,
    'access' => 'synthetic', 'refresh' => 'synthetic', 'expires' => time() + 3600,
])]);

$base = ['kind' => 'test', 'state' => 'delivered', 'local_day' => '2026-12-22', 'scheduled_at' => 1];
$insert = function ($id, $extra = []) use ($base, $binding) {
    DB::table('sms_manager_messages')->insert($extra + $base + ['dedup' => 'test-'.$id, 'remote_id' => $id, 'binding' => $binding]);
};
$insert('older');
for ($i = 0; $i < 15; $i++) {
    $insert('saved-'.$i, ['encrypted_recipient' => $cipher->encrypt('+12025550199', false)]);
}
$valid = fn ($id) => ['id' => $id, 'deviceId' => 'redmi', 'isHashed' => false, 'isEncrypted' => false, 'recipients' => [['phoneNumber' => '+12025550123']]];
$cases = [
    'good' => $valid('good'),
    'hashed' => array_replace($valid('hashed'), ['isHashed' => true]),
    'encrypted' => array_replace($valid('encrypted'), ['isEncrypted' => true]),
    'missing' => ['id' => 'missing', 'recipients' => [['phoneNumber' => '+12025550123']]],
    'multiple' => array_replace($valid('multiple'), ['recipients' => [['phoneNumber' => '+12025550123'], ['phoneNumber' => '+12025550124']]]),
    'invalid' => array_replace($valid('invalid'), ['recipients' => [['phoneNumber' => 'not-a-phone']]]),
    'mismatch' => $valid('other'),
    'wrong-device' => array_replace($valid('wrong-device'), ['deviceId' => 'other']),
    'not-found' => null,
    'foreign-binding' => null,
];
foreach (array_reverse(array_keys($cases)) as $id) {
    $insert($id, $id === 'foreign-binding' ? ['binding' => '00000000-0000-4000-8000-000000000002'] : []);
}
$insert('untracked', ['remote_id' => null]);
$insert('incoming', ['kind' => 'received']);
$mock = new MockHandler;
foreach ($cases as $id => $response) {
    if ($id !== 'foreign-binding') {
        $mock->append($response === null ? new Response(404) : new Response(200, [], json_encode($response)));
    }
}
$stack = HandlerStack::create($mock);
$requests = [];
$stack->push(Middleware::history($requests));
$gateway = new SmsGate($cipher, new Client(['handler' => $stack]));
$backfill = new RecipientBackfill($gateway, $cipher);
$counts = $backfill->run();
check($counts === ['examined' => 25, 'filled' => 1, 'skipped' => 24], 'bounded backfill recovers only one verified recipient');
$recovered = DB::table('sms_manager_messages')->where('remote_id', 'good')->value('encrypted_recipient');
check($cipher->decrypt($recovered, false) === '+12025550123' && ! str_contains($recovered, '+12025550123'), 'recovered destination encrypted');
check(DB::table('sms_manager_messages')->whereIn('remote_id', [...array_diff(array_keys($cases), ['good']), 'older', 'incoming'])->whereNotNull('encrypted_recipient')->count() === 0, 'foreign, encrypted, hashed, invalid, unmatched and outside-window records remain unknown');
check(count($requests) === 9 && collect($requests)->every(fn ($r) => $r['request']->getMethod() === 'GET' && str_contains((string) $r['request']->getUri(), '/messages/')), 'only exact outgoing ID lookups, no send or list');
check(! collect($requests)->contains(fn ($r) => str_contains((string) $r['request']->getUri(), 'older') || str_contains((string) $r['request']->getUri(), 'foreign-binding') || str_contains((string) $r['request']->getUri(), 'incoming')), 'no foreign-account or unrelated message requests');
check(DB::table('sms_manager_messages')->where('remote_id', 'good')->value('state') === 'delivered', 'backfill never changes delivery state');
check(! collect($requests)->contains(fn ($r) => str_contains((string) $r['request']->getUri(), 'saved-')), 'already recorded destinations not requested');
