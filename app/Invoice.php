<?php

namespace Modules\SmsManager;

final readonly class Invoice
{
    public function __construct(public int $companyId, public int $id, public string $name, public string $company, public string $amount, public string $due, public string $phone, public string $link) {}

    public function text(bool $reminder): string
    {
        $date = implode('/', array_reverse(explode('-', $this->due)));
        $subject = $reminder ? 'Recordatorio de pago' : 'Nueva factura';

        return "Saldar | $subject. Hola, $this->name. $this->company: $this->amount. Vencimiento: $date. Pagar factura: $this->link";
    }
}
