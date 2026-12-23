<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sms_manager_messages', function (Blueprint $table) {
            $table->text('encrypted_message')->nullable();
            $table->text('encrypted_failure')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('sms_manager_messages', function (Blueprint $table) {
            $table->dropColumn(['encrypted_message', 'encrypted_failure']);
        });
    }
};
