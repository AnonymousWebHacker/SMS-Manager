<?php

use Illuminate\Support\Facades\Route;
use Modules\SmsManager\Controller;
use Modules\SmsManager\RetentionController;

Route::prefix('api/v1/sms-manager')->middleware(['api', 'auth:sanctum'])->group(function () {
    Route::get('access', [Controller::class, 'access']);
    Route::middleware(['company', 'bouncer'])->group(function () {
        Route::get('settings', [Controller::class, 'read']);
        Route::put('settings', [Controller::class, 'save'])->name('sms-manager.save');
    });
    Route::middleware('super-admin')->group(function () {
        Route::get('gateway', [Controller::class, 'status']);
        Route::post('gateway', [Controller::class, 'link'])->name('sms-manager.link');
        Route::delete('gateway', [Controller::class, 'unlink']);
        Route::post('test', [Controller::class, 'test'])->name('sms-manager.test');
        Route::get('history', [Controller::class, 'history'])->name('sms-manager.history');
        Route::get('retention', [RetentionController::class, 'read'])->name('sms-manager.retention.read');
        Route::put('retention', [RetentionController::class, 'save'])->name('sms-manager.retention.save');
        Route::put('templates/{key}', [\Modules\SmsManager\TemplateController::class, 'save'])->name('sms-manager.templates.save');
    });
});
