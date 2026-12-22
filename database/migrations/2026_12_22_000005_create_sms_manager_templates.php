<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_manager_templates', function (Blueprint $table) {
            $table->string('key', 20)->primary();
            $table->text('text');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_manager_templates');
    }
};
