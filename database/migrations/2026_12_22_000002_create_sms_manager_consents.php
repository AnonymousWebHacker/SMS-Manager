<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_manager_consents', function (Blueprint $table) {
            $table->unsignedInteger('company_id');
            $table->unsignedInteger('customer_id');
            $table->text('encrypted_phone')->nullable();
            $table->timestamp('granted_at');
            $table->timestamp('revoked_at')->nullable();
            $table->primary(['company_id', 'customer_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_manager_consents');
    }
};
