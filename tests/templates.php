<?php

use Carbon\CarbonImmutable;
use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Foundation\Providers\FoundationServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Translation\ArrayLoader;
use Illuminate\Translation\Translator;
use Illuminate\Validation\Factory;
use Illuminate\Validation\ValidationException;
use Modules\SmsManager\Controller;
use Modules\SmsManager\Gateway;
use Modules\SmsManager\Host;
use Modules\SmsManager\Invoice;
use Modules\SmsManager\Queue;
use Modules\SmsManager\TemplateController;
use Modules\SmsManager\Templates;
use Symfony\Component\HttpKernel\Exception\HttpException;

require __DIR__.'/bootstrap.php';
$app->instance('validator', new Factory(new Translator(new ArrayLoader, 'en')));
(new FoundationServiceProvider($app))->registerRequestValidation();
$templates = app(Templates::class);
$defaults = Templates::defaults();
check($templates->all() === $defaults, 'four default global templates');
foreach ($defaults as $key => $template) {
    check(substr_count($template['text'], "\n") === 5 && str_ends_with($template['text'], 'Pagar factura: {enlace}'), 'multiline default '.$key);
    check(Templates::validateText($template['text']) === $template['text'], 'line breaks survive validation '.$key);
}

$controller = new TemplateController;
$actor = new class
{
    public bool $admin = false;

    public function isSuperAdmin(): bool
    {
        return $this->admin;
    }
};
$request = function (array $form) use ($actor) {
    $http = Request::create('/api/v1/sms-manager/templates/invoice', 'PUT', $form);
    $http->setUserResolver(fn () => $actor);

    return $http;
};
try {
    $controller->save($request(['text' => 'No autorizado {enlace}']), $templates, 'invoice');
    throw new LogicException('Non administrator saved a global template');
} catch (HttpException $e) {
    check($e->getStatusCode() === 403, 'controller rejects company roles');
}
$actor->admin = true;
try {
    $controller->save($request(['text' => 'Invalido {enlace}']), $templates, 'unknown');
    throw new LogicException('Unknown template saved');
} catch (HttpException $e) {
    check($e->getStatusCode() === 404, 'only four known template keys accepted');
}
foreach (['', 'Sin enlace', 'Hola {desconocido} {enlace}', 'Hola {{cliente}} {enlace}', 'Hola {cliente {enlace}', str_repeat('a', 600).'{enlace}', 'Hola {enlace}'.chr(0)] as $invalid) {
    try {
        $controller->save($request(['text' => $invalid]), $templates, 'invoice');
        throw new LogicException('Invalid template saved');
    } catch (ValidationException $e) {
        check(isset($e->errors()['text']), 'invalid content rejected');
    }
}
check(DB::table('sms_manager_templates')->count() === 0, 'invalid data leaves storage empty');
$text = 'Hola {cliente}, {empresa}: {monto}. Fecha {vencimiento}. Paga: {enlace}';
$result = $controller->save($request(['text' => $text]), $templates, 'invoice');
check($result['templates']['invoice']['text'] === $text && $result['templates']['before'] === $defaults['before'], 'single template saved, siblings unchanged');
check(app(Templates::class)->text('invoice') === $text && DB::table('sms_manager_templates')->count() === 1, 'override persisted and shared globally');
$phone = '+12025550123';
$invoice = new Invoice(7, 1, 'Ada', 'Empresa ejemplo', 'S/ 20.00', '2026-12-22', $phone, 'https://example.test/f/one');
$host = new class($invoice) implements Host
{
    public function __construct(private Invoice $invoice) {}

    public function due(int $companyId, string $date): iterable
    {
        return [];
    }

    public function pending(int $companyId, int $invoiceId): ?Invoice
    {
        return $companyId === $this->invoice->companyId && $invoiceId === $this->invoice->id ? $this->invoice : null;
    }
};
$gateway = new class implements Gateway
{
    public array $sent = [];

    public function link(string $username, string $password, string $device, int $sim): void {}

    public function unlink(): void {}

    public function status(): array
    {
        return ['linked' => true];
    }

    public function send(string $phone, string $text): array
    {
        $this->sent[] = $text;

        return ['state' => 'sent', 'binding' => '00000000-0000-4000-8000-000000000001', 'id' => 'mock-'.count($this->sent)];
    }

    public function receipt(string $binding, string $id): string
    {
        return 'delivered';
    }
};
$status = (new Controller)->status($request([]), $gateway);
check($status['templates']['invoice']['text'] === $text, 'gateway GET returns saved editable text');
config(['smsmanager.test_numbers' => [$phone]]);
CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-22 09:00', 'America/Lima'));
$queue = new Queue($host, $gateway, $app->make(Encrypter::class));
$queue->configure(7, ['enabled' => true, 'invoice_time' => '09:00', 'reminder_time' => '10:00', 'days' => []]);
$queue->issued(7, 1);
$queue->tick();
$queue->test($phone, 'test-template', 'invoice');
check($gateway->sent[0] === 'Hola Ada, Empresa ejemplo: S/ 20.00. Fecha 22/12/2026. Paga: https://example.test/f/one', 'scheduled invoice uses saved template');
check($gateway->sent[1] === 'PRUEBA | Hola Valeria Rojas, Academia Brisa Andina: S/ 120.00. Fecha 29/12/2026. Paga: https://example.test/f/7Kp2mQ', 'test uses same saved template with fictitious values');
foreach (['before' => -3, 'due' => 0, 'overdue' => 3] as $key => $offset) {
    $templates->save($key, 'Editada '.$key.' {enlace}');
    check($invoice->text(true, $offset) === 'Editada '.$key.' https://example.test/f/one', 'scheduled reminder uses edited '.$key);
    check(str_starts_with(Invoice::sample($key), 'PRUEBA | Editada '.$key.' '), 'sample uses edited '.$key);
}
$templates->save('invoice', 'Cambio posterior {enlace}');
check($invoice->text(false) === 'Cambio posterior https://example.test/f/one' && DB::table('sms_manager_templates')->count() === 4, 'subsequent edit replaces one global override');
CarbonImmutable::setTestNow();
echo "OK templates: no real SMS or data touched\n";
