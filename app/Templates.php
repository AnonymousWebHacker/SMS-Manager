<?php

namespace Modules\SmsManager;

use DomainException;
use Illuminate\Support\Facades\DB;

final class Templates
{
    private const TABLE = 'sms_manager_templates';

    public const MAX_LENGTH = 600;

    private const VARIABLES = ['{cliente}', '{empresa}', '{monto}', '{vencimiento}', '{enlace}'];

    public static function defaults(): array
    {
        $details = "Hola, {cliente}.\n- {empresa}\n- Monto: {monto}\n- Vencimiento: {vencimiento}\nPagar factura: {enlace}";

        return [
            'invoice' => ['label' => 'Factura creada', 'text' => "Saldar | Nueva factura.\n".$details],
            'before' => ['label' => 'Antes del vencimiento', 'text' => "Saldar | Recordatorio de pago.\n".$details],
            'due' => ['label' => 'Vence hoy', 'text' => "Saldar | Recordatorio: tu factura vence hoy.\n".$details],
            'overdue' => ['label' => 'Factura atrasada', 'text' => "Saldar | Recordatorio: factura vencida.\n".$details],
        ];
    }

    public function all(): array
    {
        $templates = self::defaults();
        foreach (DB::table(self::TABLE)->pluck('text', 'key') as $key => $text) {
            if (isset($templates[$key])) {
                $templates[$key]['text'] = $text;
            }
        }

        return $templates;
    }

    public function text(string $key): string
    {
        $default = self::defaults()[$key]['text'] ?? throw new DomainException('Plantilla desconocida.');

        return DB::table(self::TABLE)->where('key', $key)->value('text') ?? $default;
    }

    public static function validateText(string $text): string
    {
        $text = trim($text, " \r\n\t");
        if ($text === '' || mb_strlen($text) > self::MAX_LENGTH || ! mb_check_encoding($text, 'UTF-8')) {
            throw new DomainException('La plantilla debe contener de 1 a '.self::MAX_LENGTH.' caracteres.');
        }
        if (! str_contains($text, '{enlace}')) {
            throw new DomainException('La plantilla debe incluir {enlace} para que el cliente pueda pagar su factura.');
        }
        $literal = str_replace(self::VARIABLES, '', $text);
        if (str_contains($literal, '{') || str_contains($literal, '}')) {
            throw new DomainException('Usa únicamente las variables disponibles: '.implode(', ', self::VARIABLES).'.');
        }
        if (preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $literal)) {
            throw new DomainException('La plantilla contiene caracteres de control no válidos.');
        }

        return $text;
    }

    public function save(string $key, string $text): array
    {
        if (! isset(self::defaults()[$key])) {
            throw new DomainException('Plantilla desconocida.');
        }
        $text = self::validateText($text);
        DB::table(self::TABLE)->upsert([['key' => $key, 'text' => $text]], ['key'], ['text']);

        return $this->all();
    }
}
