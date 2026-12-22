<?php

namespace Modules\SmsManager;

use Illuminate\Http\Request;

final class Access
{
    public static function owner(Request $request): bool
    {
        $id = $request->header('company');

        return is_string($id) && ctype_digit($id) && (int) $id > 0 && $request->user()->isActingIn((int) $id) && ($request->user()->canManageCompanyProfile((int) $id) || $request->user()->can('sms-manager:manage-settings'));
    }
}
