<?php

namespace Modules\SmsManager;

final readonly class Invoice
{
    public function __construct(public int $companyId, public int $id, public string $name, public string $company, public string $amount, public string $due, public string $phone, public string $link) {}

    /** Global templates: the same text is used by previews, tests and scheduled sends. */
    public static function templates(): array
    {
        $details = 'Hola, {cliente}. {empresa}: {monto}. Vencimiento: {vencimiento}. Pagar factura: {enlace}';

        return [
            'invoice' => ['label' => 'Factura creada', 'text' => 'Saldar | Nueva factura. '.$details],
            'before' => ['label' => 'Antes del vencimiento', 'text' => 'Saldar | Recordatorio de pago. '.$details],
            'due' => ['label' => 'Vence hoy', 'text' => 'Saldar | Recordatorio: tu factura vence hoy. '.$details],
            'overdue' => ['label' => 'Factura atrasada', 'text' => 'Saldar | Recordatorio: factura vencida. '.$details],
        ];
    }

    public function render(string $template): string
    {
        $text = self::templates()[$template]['text'] ?? throw new \DomainException('Invalid template');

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
        $today = \Carbon\CarbonImmutable::now('America/Lima');
        $due = match ($template) {
            'before' => $today->addDays(3),
            'overdue' => $today->subDays(3),
            default => $today,
        };
        $invoice = new self(0, 0, 'Ana', 'Negocio de ejemplo', 'S/ 50.00', $due->toDateString(), '', 'https://example.test/f/ejemplo');

        return 'PRUEBA | '.$invoice->render($template);
    }
}
