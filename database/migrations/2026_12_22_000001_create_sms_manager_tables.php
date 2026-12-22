<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_manager_settings', function (Blueprint $t) {
            $t->unsignedInteger('company_id')->primary();
            $t->boolean('enabled')->default(false);
            $t->string('invoice_time', 5);
            $t->string('reminder_time', 5);
            $t->json('days');
        });
        Schema::create('sms_manager_gateway', function (Blueprint $t) {
            $t->integer('id')->primary();
            $t->text('secret');
        });
        Schema::create('sms_manager_messages', function (Blueprint $t) {
            $t->id();
            $t->unsignedInteger('company_id')->nullable();
            $t->unsignedInteger('invoice_id')->nullable();
            $t->string('kind', 20);
            $t->string('dedup')->unique();
            $t->string('state', 12)->default('pending');
            $t->date('local_day');
            $t->integer('offset_days')->nullable();
            $t->bigInteger('scheduled_at');
            $t->bigInteger('claimed_at')->nullable();
            $t->string('remote_id')->nullable();
            $t->uuid('binding')->nullable();
            $t->bigInteger('checked_at')->default(0);
            $t->index(['state', 'claimed_at', 'scheduled_at']);
            $t->index(['company_id', 'invoice_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_manager_messages');
        Schema::dropIfExists('sms_manager_gateway');
        Schema::dropIfExists('sms_manager_settings');
    }
};
