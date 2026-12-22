<?php

namespace Modules\SmsManager;

interface Gateway
{
    public function link(string $username, #[\SensitiveParameter] string $password, string $device, int $sim): void;

    public function unlink(): void;

    public function status(): array;

    /** @return array{binding:string,id:string,state:string} */
    public function send(string $phone, string $text): array;

    public function receipt(string $binding, string $id): string;
}
