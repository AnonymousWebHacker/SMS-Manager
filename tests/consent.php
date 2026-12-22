<?php

use Illuminate\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;
use Modules\SmsManager\Consents;

require __DIR__.'/bootstrap.php';
$c = new Consents(new Encrypter(random_bytes(32), 'AES-256-CBC'));
$number = '+12025550123';
config(['smsmanager.test_numbers' => [$number, '2025550123']]);
check($c->active(7, 1) === null, 'allowlist is not consent');
foreach (['2025550123', '+12025550124'] as $bad) {
    try {
        $c->grant(7, 1, $bad);
        throw new Exception('unsafe grant');
    } catch (DomainException) {
    }
}
$c->grant(7, 1, $number);
check($c->active(7, 1) === $number && $c->active(8, 1) === null && $c->active(7, 2) === null, 'consent scope');
check(! str_contains(DB::table('sms_manager_consents')->value('encrypted_phone'), $number), 'encrypted recipient');
config(['smsmanager.test_numbers' => []]);
check($c->active(7, 1) === null, 'pilot removal takes immediate effect');
config(['smsmanager.test_numbers' => [$number]]);
$c->revoke(7, 1);
check($c->active(7, 1) === null, 'revoked consent');
$c->grant(7, 1, $number);
check($c->active(7, 1) === $number, 'explicit regrant');
