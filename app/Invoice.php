<?php

namespace Modules\SmsManager;

use Carbon\CarbonImmutable;

final readonly class Invoice
{
    public function __construct(public int $companyId, public int $id, public string $name, public string $company, public string $amount, public string $due, public string $phone, public string $link) {}

    /** Global templates: the same text is used by previews, tests and scheduled sends. */
    public static function templates(): array
    {
        return app(Templates::class)->all();
    }

    public function render(string $template): string
    {
        $text = app(Templates::class)->text($template);

        return strtr($text, [
            '{cliente}' => $this->name,
            '{empresa}' => $this->company,
            '{monto}' => $this->amount,
            '{vencimiento}' => implode('/', array_reverse(explode('-', $this->due))),
            '{enlace}' => $this->link,
        ]);
    }

    public function text(bool $reminder, ?int $offset = null): string
    {
        return $this->render(! $reminder ? 'invoice' : ($offset === null || $offset < 0 ? 'before' : ($offset === 0 ? 'due' : 'overdue')));
    }

    public static function sample(string $template): string
    {
        $today = CarbonImmutable::now('America/Lima');
        $due = match ($template) {
            'invoice' => $today->addDays(7),
            'before' => $today->addDays(3),
            'overdue' => $today->subDays(3),
            default => $today,
        };
        $invoice = new self(0, 0, 'Valeria Rojas', 'Academia Brisa Andina', 'S/ 120.00', $due->toDateString(), '', 'https://example.test/f/7Kp2mQ');

        return 'PRUEBA | '.$invoice->render($template);
    }
}
