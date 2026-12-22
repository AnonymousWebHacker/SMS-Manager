<?php

use App\Domains\Sales\Application\InvoicePublicLinks;
use App\Domains\Sales\Application\InvoiceReminderService;
use App\Domains\Sales\Events\InvoiceIssued;
use App\Platform\Modules\Contracts\InvoiceReminderReader;
use App\Platform\Modules\Infrastructure\EloquentInvoiceReminderReader;
use Carbon\CarbonImmutable;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Illuminate\Encryption\Encrypter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Modules\SmsManager\Consents;
use Modules\SmsManager\Gateway;
use Modules\SmsManager\Host;
use Modules\SmsManager\Providers\SmsManagerServiceProvider;
use Modules\SmsManager\Queue;
use Modules\SmsManager\SaldarHost;
use Modules\SmsManager\SmsGate;

require __DIR__.'/bootstrap.php';
$db->bootEloquent();
$app->instance('request', Request::create('https://demo.test'));
$app['router']->get('/f/{token}', fn () => null)->name('invoice.short-link');
$app['router']->getRoutes()->refreshNameLookups();
$phone = '+12025550123';
config(['smsmanager.test_numbers' => [$phone], 'app.url' => 'https://demo.test']);
$cipher = new Encrypter(random_bytes(32), 'AES-256-CBC');
$app->instance('encrypter', $cipher);
$provider = $app->register(SmsManagerServiceProvider::class);
$provider->boot();
// Exercise the host's pure isRemindable predicate without constructing its mail stack.
$service = (new ReflectionClass(InvoiceReminderService::class))->newInstanceWithoutConstructor();
$reader = new EloquentInvoiceReminderReader($service, new InvoicePublicLinks);
$app->instance(InvoiceReminderReader::class, $reader);
$host = $app->make(Host::class);
check($host instanceof SaldarHost, 'real host reader selected after provider registration');
foreach ([
    'companies (id integer primary key,name text)',
    'customers (id integer primary key,company_id integer,name text,phone text,reminders_paused integer)',
    'company_settings (company_id integer,option text,value text)',
    'currencies (id integer primary key,code text,precision integer)',
    'invoices (id integer primary key,company_id integer,customer_id integer,currency_id integer,invoice_number text,due_date text,due_amount integer,status text,paid_status text,reminders_paused integer,type text,public_token text,public_token_issued_on text)',
] as $table) {
    DB::statement('create table '.$table);
}
DB::table('companies')->insert(['id' => 7, 'name' => 'Demo']);
DB::table('customers')->insert(['id' => 1, 'company_id' => 7, 'name' => 'Ada', 'phone' => $phone, 'reminders_paused' => 0]);
DB::table('currencies')->insert(['id' => 1, 'code' => 'PEN', 'precision' => 2]);
$base = ['company_id' => 7, 'customer_id' => 1, 'currency_id' => 1, 'due_date' => '2026-12-22', 'due_amount' => 12345, 'status' => 'SENT', 'paid_status' => 'UNPAID', 'reminders_paused' => 0, 'type' => 'INVOICE'];
for ($id = 1; $id <= 102; $id++) {
    DB::table('invoices')->insert(['id' => $id, 'invoice_number' => "DEMO-$id"] + $base);
}
$consent = app(Consents::class);
$consent->grant(8, 1, $phone);
check($host->pending(7, 1) === null && ! DB::table('invoices')->whereNotNull('public_token')->exists(), 'other company consent cannot create link');
$consent->grant(7, 1, $phone);
$connection = DB::connection();
$connection->enableQueryLog();
check(iterator_to_array($host->due(7, '2026-12-22')) === range(1, 102), 'three cursor pages in ID order');
$reads = array_filter($connection->getQueryLog(), fn ($q) => str_contains($q['query'], 'sms_manager_consents'));
$connection->disableQueryLog();
$connection->flushQueryLog();
check(count($reads) === 3, 'one consent query per nonempty page');
check(! iterator_to_array($host->due(8, '2026-12-22')) && ! iterator_to_array($host->due(7, '2026-12-23')), 'exact tenant and date');
$invoice = $host->pending(7, 1);
check($invoice?->amount === 'PEN 123.45' && $invoice->link === 'https://demo.test/f/'.DB::table('invoices')->where('id', 1)->value('public_token'), 'same short link and PEN amount');
check($host->pending(7, 999) === null && $host->pending(8, 1) === null, 'missing or foreign invoice');
foreach (['2025550123', '+12025550124'] as $bad) {
    DB::table('customers')->update(['phone' => $bad]);
    check($host->pending(7, 1) === null, 'reject local or changed contact');
}
DB::table('customers')->update(['phone' => $phone, 'reminders_paused' => 1]);
check($host->pending(7, 1) === null, 'paused customer');
DB::table('customers')->update(['reminders_paused' => 0]);
DB::table('invoices')->where('id', '>', 4)->update(['reminders_paused' => 1]);
foreach ([['due_amount' => 0], ['status' => 'DRAFT'], ['paid_status' => 'PAID'], ['type' => 'CREDIT_NOTE'], ['reminders_paused' => 1], ['currency_id' => 99], ['customer_id' => null]] as $bad) {
    DB::table('invoices')->where('id', 4)->update($bad);
    check($host->pending(7, 4) === null, 'reject invalid '.key($bad));
}
DB::table('invoices')->where('id', 4)->update($base);
DB::table('currencies')->update(['precision' => 3]);
DB::table('invoices')->where('id', 4)->update(['due_amount' => 1]);
check($host->pending(7, 4)?->amount === 'PEN 0.001', 'minor units with leading zeros');
DB::table('currencies')->update(['precision' => 2]);
$mock = new MockHandler([
    new Response(200, [], json_encode(['access_token' => 'fake', 'refresh_token' => 'fake-rotation', 'expires_at' => gmdate('c', time() + 3600)])),
    new Response(200, [], '[{"id":"redmi","state":"Active"}]'),
    new Response(202, [], '{"id":"one","state":"Pending"}'),
    new Response(202, [], '{"id":"two","state":"Sent"}'),
]);
$requests = [];
$stack = HandlerStack::create($mock);
$stack->push(Middleware::history($requests));
$gateway = new SmsGate($cipher, new Client(['handler' => $stack]));
$app->instance(Gateway::class, $gateway);
$gateway->link('demo', 'synthetic', 'redmi', 1);
$q = app(Queue::class);
$clock = fn ($time) => CarbonImmutable::setTestNow(CarbonImmutable::parse("2026-12-22 $time", 'America/Lima'));
$clock('08:00');
$q->configure(7, ['enabled' => true, 'invoice_time' => '09:00', 'reminder_time' => '10:00', 'days' => [0]]);
foreach ([1, 1, 2, 3, 4] as $id) {
    Event::dispatch(new InvoiceIssued($id, 7));
}
$q->tick();
check(count($q->history(1)) === 4 && count($requests) === 2, 'scheduled unique issuance before Lima cutoff');
DB::table('invoices')->where('id', 2)->update(['paid_status' => 'PAID']);
DB::table('invoices')->where('id', 3)->update(['reminders_paused' => 1]);
DB::table('invoices')->where('id', 4)->update(['customer_id' => null]);
$clock('09:00');
$q->tick();
$q->tick();
check(count($requests) === 3, 're-read paid, paused and removed recipient before submission');
$payload = json_decode($requests[2]['request']->getBody(), true);
check($payload['phoneNumbers'] === [$phone] && $payload['deviceId'] === 'redmi' && $payload['simNumber'] === 1 && str_contains($payload['textMessage']['text'], $invoice->link), 'mock SMSGate receives exact URL, device, SIM and recipient');
$clock('10:00');
$q->tick();
$q->tick();
check(count($requests) === 4 && count($q->history(1)) === 5 && str_contains((string) $requests[3]['request']->getBody(), 'Recordatorio'), 'one reminder for the due date');
$clock('11:00');
DB::table('invoices')->where('id', 5)->update(['reminders_paused' => 0, 'due_date' => '2026-12-25']);
Event::dispatch(new InvoiceIssued(5, 7));
$q->tick();
check($q->history(1)[0]->scheduled_at === CarbonImmutable::parse('2026-12-23 09:00', 'America/Lima')->timestamp, 'after cutoff rolls to next Lima day');
$consent->revoke(7, 1);
CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-23 09:00', 'America/Lima'));
$q->tick();
check(count($requests) === 4 && $q->history(1)[0]->state === 'failed', 'revocation between queue and send blocks delivery');
