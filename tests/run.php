<?php

use App\Domains\Sales\Events\InvoiceIssued;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Translation\ArrayLoader;
use Illuminate\Translation\Translator;
use Illuminate\Validation\Factory;
use Modules\SmsManager\Controller;
use Modules\SmsManager\Gateway;
use Modules\SmsManager\Host;
use Modules\SmsManager\Input;
use Modules\SmsManager\Invoice;
use Modules\SmsManager\Providers\SmsManagerServiceProvider;
use Modules\SmsManager\Queue;

require __DIR__.'/bootstrap.php';
$provider = $app->register(SmsManagerServiceProvider::class);
$provider->boot();
$routes = $app['router']->getRoutes();
$routes->refreshNameLookups();
check(count($routes) === 11 && in_array('super-admin', $routes->getByName('sms-manager.test')->middleware()), 'provider and routes');
foreach (['sms-manager.retention.read', 'sms-manager.retention.save', 'sms-manager.templates.save'] as $name) {
    check(in_array('super-admin', $routes->getByName($name)->middleware()), 'global configuration route administrator only');
}
$actor = new class
{
    public bool $admin = false;

    public bool $owner = true;

    public bool $ownerRole = false;

    public bool $permitted = false;

    public function can($ability)
    {
        return $this->permitted && $ability === "sms-manager:manage-settings";
    }

    public function isOwner()
    {
        return $this->owner;
    }

    public function isActingIn($company)
    {
        return $company === 7;
    }

    public function canManageCompanyProfile($company)
    {
        return $this->isActingIn($company) && ($this->owner || $this->ownerRole);
    }

    public function isSuperAdmin()
    {
        return $this->admin;
    }
};
$request = new Input;
$request->setUserResolver(fn () => $actor);
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.save'));
$request->headers->set('company', '7');
check($request->authorize(), 'scoped owner');
$validator = new Factory(new Translator(new ArrayLoader, 'en'));
$data = ['company_id' => 7, 'enabled' => true, 'days' => [-3, 0, 3], 'invoice_time' => '08:00', 'reminder_time' => '18:30'];
check($validator->make($data, $request->rules())->passes(), 'valid owner settings');
check($validator->make(['company_id' => 8] + $data, $request->rules())->fails(), 'stale company form rejected');
check($validator->make(['days' => [1, 1]] + $data, $request->rules())->fails(), 'duplicate offsets rejected');
$request->headers->set('company', '8');
check(! $request->authorize(), 'wrong scope');
$request->headers->set('company', '7');
$actor->owner = false;
check(! $request->authorize(), 'member denied');
$actor->ownerRole = true;
check($request->authorize(), 'non-positional Propietario role allowed');
$request->headers->set('company', '8');
check(! $request->authorize(), 'Propietario role denied outside company scope');
$request->headers->set('company', '7');
$actor->ownerRole = false;
$actor->permitted = true;
check($request->authorize(), 'delegated settings ability');
$request->headers->set('company', '8');
check(! $request->authorize(), 'delegated actor cannot cross company');
$request->headers->set('company', '7');
$actor->permitted = false;
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.test'));
check(! $request->authorize(), 'admin required');
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.history'));
$actor->ownerRole = true;
check(! $request->authorize() && in_array('super-admin', $routes->getByName('sms-manager.history')->middleware()), 'company owner cannot access recipient history');
$actor->ownerRole = false;
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.test'));
$actor->admin = true;
check($request->authorize(), 'global admin');
$host = new class implements Host
{
    public array $rows = [];

    public function due(int $companyId, string $date): iterable
    {
        foreach ($this->rows as $row) {
            if ($row->companyId === $companyId && $row->due === $date) {
                yield $row->id;
            }
        }
    }

    public function pending(int $companyId, int $invoiceId): ?Invoice
    {
        return $this->rows[$invoiceId] ?? null;
    }
};
check(! config('smsmanager.test_numbers') && $app->make(Host::class)->pending(7, 1) === null, 'default transport guard');
config(['smsmanager.test_numbers' => ['+12025550123']]);
$app->instance(Host::class, $host);
$fake = new class implements Gateway
{
    public array $sent = [];

    public bool $fail = false;

    public function link(string $username, string $password, string $device, int $sim): void {}

    public function unlink(): void {}

    public function status(): array
    {
        return [];
    }

    public function send(string $phone, string $text): array
    {
        check(DB::table('sms_manager_messages')->whereNotNull('encrypted_recipient')->count() === count($this->sent) + 1, 'recipient stored before gateway attempt');
        $snapshots = DB::table('sms_manager_messages')->whereNotNull('encrypted_message')->pluck('encrypted_message')->all();
        check(count($snapshots) === count($this->sent) + 1 && in_array($text, array_map(fn ($v) => app('encrypter')->decrypt($v, false), $snapshots), true), 'exact body encrypted before gateway attempt');
        $this->sent[] = $text;
        if ($this->fail) {
            throw new RuntimeException;
        }

        return ['state' => 'pending', 'id' => 'm1', 'binding' => '00000000-0000-4000-8000-000000000001'];
    }

    public function receipt(string $binding, string $id): string
    {
        return 'delivered';
    }
};
$app->instance(Gateway::class, $fake);
$q = app(Queue::class);
$clock = fn ($time) => CarbonImmutable::setTestNow(CarbonImmutable::parse("2026-12-22 $time", 'America/Lima'));
$clock('08:00');
$q->configure(7, ['enabled' => true, 'invoice_time' => '09:00', 'reminder_time' => '10:00', 'days' => [-1, 0, 1]]);
check(! $q->settings(8)['enabled'], 'company isolation');
foreach ([1 => 22, 2 => 21, 3 => 23, 4 => 22, 5 => 22] as $id => $day) {
    $host->rows[$id] = new Invoice($id === 5 ? 8 : 7, $id, 'Ada', 'Demo', 'PEN 1.00', "2026-12-$day", '+12025550123', 'https://example.test/i/demo');
    foreach ([1, 2] as $_) {
        Event::dispatch(new InvoiceIssued($id, 7));
    }
}
check(count($q->history(1)) === 4 && ! $fake->sent, 'after-commit event and unique queue');
check(DB::table('sms_manager_messages')->whereNotNull('encrypted_recipient')->count() === 0 && ! array_filter(array_column($q->history(1), 'recipient')), 'queued unsent rows contain no destination');
unset($host->rows[4]);
$q->tick();
check(! $fake->sent, 'Lima schedule');
$clock('09:00');
$q->tick();
$q->tick();
check(count($fake->sent) === 3 && str_contains($fake->sent[0], 'https://example.test/i/demo'), 'paid and wrong tenant suppressed');
$stored = DB::table('sms_manager_messages')->whereNotNull('encrypted_recipient')->pluck('encrypted_recipient')->all();
check(count($stored) === 3 && count(array_unique($stored)) === 3 && ! str_contains(implode(' ', $stored), '+12025550123'), 'destination snapshots encrypted at rest with randomized ciphertext');
check(array_count_values(array_filter(array_column($q->history(1), 'recipient'))) === ['+12025550123' => 3] && ! property_exists($q->history(1)[0], 'encrypted_recipient'), 'admin history decrypts exact destination without returning ciphertext');
check(DB::table('sms_manager_messages')->where('invoice_id', 4)->value('encrypted_recipient') === null, 'paid invoice stores no destination');
$clock('10:00');
$q->tick();
$q->tick();
check(count($fake->sent) === 6, 'before, on and after, no duplicates');
// Receipt polling uses wall time and ignores claims older than 24 hours.
DB::table('sms_manager_messages')->whereNotNull('remote_id')->update(['checked_at' => 0, 'claimed_at' => time() - 120]);
$q->tick();
check($q->history(1)[0]->state === 'delivered', 'receipt without resend');
$fake->fail = true;
$q->test('+12025550123', 'one');
$q->test('+12025550124', 'one');
$q->tick();
check(count($fake->sent) === 7 && $q->history(1)[0]->state === 'failed', 'no retry after failure');
check($q->history(1)[0]->message === end($fake->sent) && $q->history(1)[0]->failure !== null && ! property_exists($q->history(1)[0], 'encrypted_message'), 'failed message retains body and reason without leaking ciphertext');
check($q->history(1)[0]->recipient === '+12025550123', 'failed gateway attempt retains original recipient, duplicate does not overwrite');
$fake->fail = false;
config(['smsmanager.test_numbers' => []]);
$q->test('+12025550124', 'two');
$q->test('+12025550124', 'two');
check(count($fake->sent) === 8 && $q->history(1)[0]->state === 'pending', 'manual admin test accepts a valid number without pilot list and deduplicates');
check(str_starts_with(end($fake->sent), 'PRUEBA |') && str_contains(end($fake->sent), 'Valeria Rojas') && str_contains(end($fake->sent), 'Academia Brisa Andina') && str_contains(end($fake->sent), 'S/ 120.00') && str_contains(end($fake->sent), 'https://example.test/f/7Kp2mQ'), 'general test renders complete fictional invoice');
try {
    $q->test('invalid', 'three');
    throw new Exception('not denied');
} catch (DomainException) {
}
check(count($fake->sent) === 8, 'invalid manual test blocked');
$host->rows[6] = new Invoice(7, 6, 'Ada', 'Demo', 'PEN 1.00', '2026-12-22', '+12025550124', 'https://example.test/i/demo');
$clock('08:00');
$q->issued(7, 6);
$clock('10:00');
$q->tick();
check(count($fake->sent) === 8, 'automatic invoice sends remain blocked without pilot list');
check(DB::table('sms_manager_messages')->where('invoice_id', 6)->whereNotNull('encrypted_recipient')->count() === 0, 'permission-blocked automatic invoice stores no recipient');
$actor->admin = false;
$actor->ownerRole = true;
$settings = (new Controller)->read($request, $q);
check(! array_key_exists('recipient', $settings) && ! array_key_exists('encrypted_recipient', $settings), 'company settings response contains no recipient');
$actor->admin = true;
$actor->ownerRole = false;
foreach (array_keys(Invoice::templates()) as $template) {
    $q->test('+12025550124', 'template-'.$template, $template);
    check(str_starts_with(end($fake->sent), 'PRUEBA |') && str_contains(end($fake->sent), 'https://example.test/f/7Kp2mQ') && !str_contains(end($fake->sent), '{cliente}'), 'safe example '.$template);
}
check(count(array_unique(array_slice($fake->sent, -4))) === 4, 'four distinct template texts');
check(str_contains($host->rows[6]->text(true, 1), 'vencida') && str_contains($host->rows[6]->text(true, 0), 'vence hoy'), 'scheduled templates match reminder offset');
for ($i = 0; $i < 110; $i++) {
    DB::table('sms_manager_messages')->insert(['kind' => 'test', 'dedup' => 'fixture-'.$i, 'local_day' => '2026-12-22', 'scheduled_at' => 1]);
}
$corruptId = DB::table('sms_manager_messages')->insertGetId(['kind' => 'test', 'dedup' => 'corrupt-recipient', 'local_day' => '2026-12-22', 'scheduled_at' => 1, 'encrypted_recipient' => 'corrupt']);
$invalidId = DB::table('sms_manager_messages')->insertGetId(['kind' => 'test', 'dedup' => 'invalid-recipient', 'local_day' => '2026-12-22', 'scheduled_at' => 1, 'encrypted_recipient' => app('encrypter')->encrypt('not-e164', false)]);
$history = $q->history(1);
check($history[0]->id == $invalidId && $history[0]->recipient === null && $history[1]->id == $corruptId && $history[1]->recipient === null && $history[2]->recipient === null, 'corrupt, invalid and historical row destinations return null');
check(! property_exists($history[0], 'encrypted_recipient'), 'invalid ciphertext is never exposed');
foreach ([25, 50, 100] as $size) {
    $first = $q->historyPage(1, $size);
    $second = $q->historyPage(2, $size);
    check(count($first['data']) === $size && $first['has_more'] && $first['data'][$size - 1]->id > $second['data'][0]->id, 'history page size and ordering '.$size);
}
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.history'));
check($validator->make(['page' => 1, 'per_page' => 100], $request->rules())->passes() && $validator->make(['per_page' => 9999], $request->rules())->fails(), 'bounded pagination validation');
$request->setRouteResolver(fn () => $routes->getByName('sms-manager.test'));
check($validator->make(['phone' => '+12025550123', 'key' => '00000000-0000-4000-8000-000000000001', 'template' => 'overdue'], $request->rules())->passes() && $validator->make(['phone' => '+12025550123', 'key' => '00000000-0000-4000-8000-000000000001', 'template' => 'arbitrary'], $request->rules())->fails(), 'template allowlist');

foreach (array_reverse($migrations) as $migration) {
    $migration->down();
}
check(! $app['db.schema']->hasTable('sms_manager_messages'), 'rollback');
