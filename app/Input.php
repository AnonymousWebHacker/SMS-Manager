<?php

namespace Modules\SmsManager;

use Illuminate\Foundation\Http\FormRequest;

class Input extends FormRequest
{
    public function authorize(): bool
    {
        return $this->routeIs('sms-manager.save') ? Access::owner($this) : $this->user()->isSuperAdmin();
    }

    public function rules(): array
    {
        return match ($this->route()->getName()) {
            'sms-manager.save' => ['company_id' => ['required', 'integer', 'in:'.(int) $this->header('company')], 'enabled' => 'required|boolean', 'invoice_time' => 'required|date_format:H:i', 'reminder_time' => 'required|date_format:H:i', 'days' => 'present|array|list', 'days.*' => 'integer|distinct|between:-3652058,3652058'],
            'sms-manager.link' => ['username' => 'required|string|max:255', 'password' => 'required|string|max:1024', 'device' => 'required|string|max:21', 'sim' => 'required|integer|between:1,3'],
            'sms-manager.test' => ['phone' => ['required', 'string', 'regex:/^\+[1-9]\d{7,14}$/D'], 'key' => 'required|uuid', 'template' => ['sometimes', 'string', 'in:'.implode(',', array_keys(Templates::defaults()))]],
            'sms-manager.history' => ['page' => 'sometimes|integer|min:1|max:10000000', 'per_page' => 'sometimes|integer|in:25,50,100'],
        };
    }
}
