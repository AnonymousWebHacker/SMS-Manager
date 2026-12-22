<?php

namespace Modules\SmsManager;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class RetentionController
{
    public function read(Request $request, Retention $retention): array
    {
        abort_unless($request->user()?->isSuperAdmin(), 403);

        return $retention->settings();
    }

    public function save(Request $request, Retention $retention): array
    {
        abort_unless($request->user()?->isSuperAdmin(), 403);
        $data = $request->validate([
            'max_messages' => ['required', 'integer', Rule::in(Retention::COUNTS)],
            'max_days' => ['present', 'nullable', 'integer', Rule::in(Retention::DAYS)],
        ]);

        return $retention->configure((int) $data['max_messages'], $data['max_days'] === null ? null : (int) $data['max_days']);
    }
}
