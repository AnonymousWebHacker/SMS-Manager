<?php

namespace Modules\SmsManager;

use DomainException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

final class TemplateController
{
    public function save(Request $request, Templates $templates, string $key): array
    {
        abort_unless($request->user()?->isSuperAdmin(), 403);
        abort_unless(isset(Templates::defaults()[$key]), 404);
        $data = $request->validate(['text' => ['required', 'string', 'max:'.Templates::MAX_LENGTH]]);
        try {
            return ['templates' => $templates->save($key, $data['text'])];
        } catch (DomainException $error) {
            throw ValidationException::withMessages(['text' => [$error->getMessage()]]);
        }
    }
}
