<?php

namespace Modules\SmsManager;

use GuzzleHttp\Client;
use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

final class SmsGate implements Gateway
{
    private const URL = 'https://api.sms-gate.app/3rdparty/v1/';

    private const TABLE = 'sms_manager_gateway';

    public function __construct(private Encrypter $cipher, private Client $http = new Client) {}

    private function call(string $method, string $path, #[\SensitiveParameter] array $options): array
    {
        try {
            $response = $this->http->request($method, self::URL.$path, [
                'timeout' => 8, 'connect_timeout' => 3, 'allow_redirects' => false, 'http_errors' => false,
            ] + $options);
            if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300 && is_array($value = json_decode((string) $response->getBody(), true))) {
                return $value;
            }
        } catch (Throwable) {
        }
        throw new RuntimeException('SMS gateway request failed');
    }

    private function bearer(#[\SensitiveParameter] string $token): array
    {
        return ['headers' => ['Authorization' => 'Bearer '.$token]];
    }

    private function save(#[\SensitiveParameter] array $pair, array $device): array
    {
        $expires = strtotime($pair['expires_at'] ?? '');
        if (! $expires || $expires <= time() || empty($pair['refresh_token']) || empty($pair['access_token'])) {
            throw new RuntimeException('Invalid SMS session');
        }
        $session = $device + ['access' => $pair['access_token'], 'refresh' => $pair['refresh_token'], 'expires' => $expires];
        DB::table(self::TABLE)->upsert([['id' => 1, 'secret' => $this->cipher->encrypt($session)]], ['id'], ['secret']);

        return $session;
    }

    public function link(string $username, #[\SensitiveParameter] string $password, string $device, int $sim): void
    {
        $pair = $this->call('POST', 'auth/token', ['auth' => [$username, $password], 'json' => ['ttl' => 3600, 'scopes' => ['messages:send', 'messages:read', 'devices:list']]]);
        $this->device($pair['access_token'] ?? '', $device);
        $this->save($pair, compact('device', 'sim') + ['binding' => (string) Str::uuid()]);
    }

    private function device(#[\SensitiveParameter] string $access, string $id): array
    {
        foreach ($this->call('GET', 'devices', $this->bearer($access)) as $d) {
            if (($d['id'] ?? null) === $id && empty($d['deletedAt']) && strtolower($d['state'] ?? 'active') === 'active') {
                return $d;
            }
        }
        throw new RuntimeException('Device unavailable');
    }

    public function unlink(): void
    {
        DB::table(self::TABLE)->where('id', 1)->delete();
    }

    private function session(): array
    {
        return DB::transaction(function () {
            $secret = DB::table(self::TABLE)->where('id', 1)->lockForUpdate()->value('secret');
            if (! $secret) {
                throw new RuntimeException('Gateway disconnected');
            }
            $s = $this->cipher->decrypt($secret);
            if ($s['expires'] > time() + 90) {
                return $s;
            }
            $pair = $this->call('POST', 'auth/token/refresh', $this->bearer($s['refresh']));

            return $this->save($pair, array_intersect_key($s, array_flip(['device', 'sim', 'binding'])));
        });
    }

    public function status(): array
    {
        $linked = DB::table(self::TABLE)->where('id', 1)->exists();
        $connected = false;
        $status = $linked ? 'unknown' : 'unlinked';
        if ($linked) {
            try {
                $s = $this->session();
                $d = $this->device($s['access'], $s['device']);
                $seen = strtotime($d['lastSeen'] ?? '');
                $connected = $seen && abs(time() - $seen) <= 1200;
                $status = $seen ? ($connected ? 'recent' : 'stale') : 'unknown';
            } catch (Throwable) {
            }
        }

        return compact('linked', 'connected', 'status');
    }

    private function state(array $result): string
    {
        return match (strtolower($result['state'] ?? '')) {
            'sent' => 'sent','delivered' => 'delivered','failed','expired','cancelled','canceled' => 'failed',default => 'pending'
        };
    }

    public function send(string $phone, string $text): array
    {
        $s = $this->session();
        $result = $this->call('POST', 'messages', $this->bearer($s['access']) + ['json' => [
            'deviceId' => $s['device'], 'simNumber' => $s['sim'], 'textMessage' => ['text' => $text],
            'phoneNumbers' => [$phone], 'withDeliveryReport' => true, 'ttl' => 300]]);
        if (empty($result['id'])) {
            throw new RuntimeException('Missing message ID');
        }

        return ['binding' => $s['binding'], 'id' => $result['id'], 'state' => $this->state($result), 'reason' => $this->failureReason($result)];
    }

    /**
     * Recover a destination only from an exact, outbound, previously tracked ID
     * tied to the current gateway account/device. Never list remote messages.
     */
    public function historicalRecipient(string $binding, string $id): ?string
    {
        if ($id === '' || $binding === '') {
            return null;
        }
        $s = $this->session();
        if ($binding !== $s['binding']) {
            return null;
        }
        $result = $this->call('GET', 'messages/'.rawurlencode($id), $this->bearer($s['access']));
        if (($result['id'] ?? null) !== $id
            || ($result['isHashed'] ?? null) !== false
            || ($result['isEncrypted'] ?? null) !== false
            || (isset($result['deviceId']) && $result['deviceId'] !== $s['device'])) {
            return null;
        }
        $recipients = $result['recipients'] ?? null;
        if (! is_array($recipients) || ! array_is_list($recipients) || count($recipients) !== 1) {
            return null;
        }
        $phone = $recipients[0]['phoneNumber'] ?? null;

        return is_string($phone) && preg_match('/^\+[1-9]\d{7,14}$/D', $phone) ? $phone : null;
    }

    private function failureReason(array $result): ?string
    {
        if ($this->state($result) !== 'failed') {
            return null;
        }
        $reason = $result['recipients'][0]['reason'] ?? $result['reason'] ?? null;
        if (is_string($reason) && trim($reason) !== '') {
            return mb_substr(trim(preg_replace('/[\\x00-\\x1F\\x7F]/u', ' ', $reason) ?? ''), 0, 250);
        }
        return match (strtolower($result['state'] ?? '')) {
            'expired' => 'El envío expiró.',
            'cancelled', 'canceled' => 'El envío se canceló.',
            default => null,
        };
    }

    public function receipt(string $binding, string $id): string
    {
        return $this->receiptDetails($binding, $id)['state'];
    }

    public function receiptDetails(string $binding, string $id): array
    {
        $s = $this->session();
        if ($binding !== $s['binding']) {
            throw new RuntimeException('Gateway changed');
        }
        $result = $this->call('GET', 'messages/'.rawurlencode($id), $this->bearer($s['access']));
        if (($result['id'] ?? null) !== $id) {
            throw new RuntimeException('Invalid message ID');
        }

        return ['state' => $this->state($result), 'reason' => $this->failureReason($result)];
    }
}
