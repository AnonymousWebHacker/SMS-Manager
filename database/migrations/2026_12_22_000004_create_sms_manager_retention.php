<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_manager_retention', function (Blueprint $t) {
            $t->integer('id')->primary();
            $t->unsignedInteger('max_messages')->default(500);
            $t->unsignedInteger('max_days')->nullable();
            $t->date('last_pruned_on')->nullable();
        });
        Schema::create('sms_manager_invoice_dedup', function (Blueprint $t) {
            $t->string('dedup')->primary();
        });
        DB::table('sms_manager_retention')->insert(['id' => 1]);
        // Retain only the immutable invoice notification key, never its destination or content.
        DB::table('sms_manager_invoice_dedup')->insertUsing(
            ['dedup'],
            DB::table('sms_manager_messages')->select('dedup')->where('kind', 'invoice')
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_manager_retention');
        Schema::dropIfExists('sms_manager_invoice_dedup');
    }
};
