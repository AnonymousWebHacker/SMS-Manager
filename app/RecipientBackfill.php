<?php

namespace Modules\SmsManager;

use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Support\Facades\DB;
use Throwable;

final class RecipientBackfill
{
    public function __construct(private SmsGate $gateway, private Encrypter $cipher) {}

    /** Inspect only the latest 25 locally tracked outbound messages. */
    public function run(): array
    {
        $messages = DB::table('sms_manager_messages')
            ->whereIn('kind', ['test', 'invoice', 'reminder'])
            ->whereNotNull('remote_id')->whereNotNull('binding')
            ->orderByDesc('id')->limit(25)
            ->get(['id', 'remote_id', 'binding', 'encrypted_recipient']);
        $examined = $messages->count();
        $filled = 0;

        foreach ($messages as $row) {
            if ($row->encrypted_recipient !== null) {
                continue;
            }
            try {
                $phone = $this->gateway->historicalRecipient($row->binding, $row->remote_id);
                if ($phone === null) {
                    continue;
                }

                // A concurrent writer/rebind or prior result must not be overwritten.
                $filled += DB::table('sms_manager_messages')->where('id', $row->id)
                    ->where('remote_id', $row->remote_id)->where('binding', $row->binding)
                    ->whereNull('encrypted_recipient')
                    ->update(['encrypted_recipient' => $this->cipher->encrypt($phone, false)]);
            } catch (Throwable) {
                // Unavailable, unreadable, or unmatched provider records stay unknown.
            }
        }

        return ['examined' => $examined, 'filled' => $filled, 'skipped' => $examined - $filled];
    }
}
