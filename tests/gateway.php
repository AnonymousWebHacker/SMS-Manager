<?php

use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Illuminate\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;
use Modules\SmsManager\SmsGate;

require __DIR__.'/bootstrap.php';
$pair = fn ($v, $ttl) => ['access_token' => 'access-'.$v, 'refresh_token' => 'refresh-'.$v, 'expires_at' => gmdate('c', time() + $ttl)];
$devices = [['id' => 'redmi', 'lastSeen' => gmdate('c'), 'state' => 'Active']];
$mock = new MockHandler(array_map(fn ($v) => new Response(200, [], json_encode($v)), [$pair(1, 30), $devices, $pair(2, 3600), $devices, ['id' => 'm2', 'state' => 'Processed'], ['id' => 'm2', 'state' => 'Sent']]));
$stack = HandlerStack::create($mock);
$requests = [];
$stack->push(Middleware::history($requests));
$gateway = new SmsGate(new Encrypter(random_bytes(32), 'AES-256-CBC'), new Client(['handler' => $stack]));
$gateway->link('fiction', 'not-real', 'redmi', 1);
check($gateway->status()['connected'], 'device status');
check(! str_contains(DB::table('sms_manager_gateway')->value('secret'), 'refresh-'), 'encrypted storage');
$result = $gateway->send('+12025550123', 'test');
check($result['state'] === 'pending' && $gateway->receipt($result['binding'], 'm2') === 'sent', 'processed is not sent');
check($requests[2]['request']->getHeaderLine('Authorization') === 'Bearer refresh-1' && $requests[4]['request']->getHeaderLine('Authorization') === 'Bearer access-2', 'rotated JWT');
check(json_decode($requests[0]['request']->getBody(), true)['scopes'] === ['messages:send', 'messages:read', 'devices:list'], 'least privilege');
$mock->append(new Response(200, [], json_encode([['id' => 'redmi', 'lastSeen' => gmdate('c', time() - 900), 'state' => 'Active']])), new Response(200, [], json_encode([['id' => 'redmi', 'lastSeen' => gmdate('c', time() - 1300), 'state' => 'Active']])), new Response(503));
check($gateway->status()['connected'], 'normal 15-minute idle polling is not offline');
check($gateway->status()['status'] === 'stale', 'stale activity distinct from unlinked');
check($gateway->status()['status'] === 'unknown', 'provider error is not reported as offline');
$gateway->unlink();
check(! $gateway->status()['linked'], 'unlink');

$mock->append(new Response(200, [], json_encode($pair(3, 30))), new Response(200, [], json_encode($devices)), new Response(401, [], 'secret-marker'));
$gateway->link('fiction', 'not-real', 'redmi', 1);
try {
    $gateway->send('+12025550123', 'test');
    throw new Exception('expired refresh was accepted');
} catch (RuntimeException $e) {
    check(! str_contains($e->getMessage(), 'secret-marker') && count($requests) === 12, 'refresh refused without send or secret leakage');
}
