<?php

namespace Modules\SmsManager;

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;

final class Consents
{
    private const TABLE = 'sms_manager_consents';

    public function __construct(private Encrypter $cipher) {}

    private function allowed(string $phone): bool
    {
        return preg_match('/^\+[1-9][0-9]{7,14}$/D', $phone) && in_array($phone, config('smsmanager.test_numbers', []), true);
    }

    public function grant(int $company, int $customer, #[\SensitiveParameter] string $phone): void
    {
        if ($company < 1 || $customer < 1 || ! $this->allowed($phone)) {
            throw new \DomainException('Invalid pilot consent');
        }
        DB::table(self::TABLE)->upsert([[
            'company_id' => $company, 'customer_id' => $customer,
            'encrypted_phone' => $this->cipher->encrypt($phone, false), 'granted_at' => now('UTC'), 'revoked_at' => null,
        ]], ['company_id', 'customer_id'], ['encrypted_phone', 'granted_at', 'revoked_at']);
    }

    public function revoke(int $company, int $customer): void
    {
        DB::table(self::TABLE)->where('company_id', $company)->where('customer_id', $customer)->whereNull('revoked_at')
            ->update(['encrypted_phone' => null, 'revoked_at' => now('UTC')]);
    }

    public function active(int $company, int $customer): ?string
    {
        return $this->activeFor($company, [$customer])[$customer] ?? null;
    }

    /** @return array<int,string> keyed by customer ID for one bounded page */
    public function activeFor(int $company, array $customers): array
    {
        if (! config('smsmanager.test_numbers', [])) {
            return [];
        }
        $records = DB::table(self::TABLE)->where('company_id', $company)
            ->whereIn('customer_id', array_unique($customers))->whereNull('revoked_at')
            ->pluck('encrypted_phone', 'customer_id');

        return $records->map(fn ($value) => $this->decode($value))->filter()->all();
    }

    private function decode(?string $value): ?string
    {
        if (! $value) {
            return null;
        }
        try {
            $phone = $this->cipher->decrypt($value, false);
        } catch (DecryptException) {
            return null;
        }

        return $this->allowed($phone) ? $phone : null;
    }
}
