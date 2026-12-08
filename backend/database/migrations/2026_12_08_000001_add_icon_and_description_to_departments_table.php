<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ikon & penjelasan singkat tiap bidang: dulu hanya ada di frontend (BIDANG_META),
 * jadi bidang baru buatan admin tampil tanpa ikon dan tanpa penjelasan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->string('icon', 16)->nullable()->after('slug');
            $table->text('description')->nullable()->after('icon');
        });
    }

    public function down(): void
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->dropColumn(['icon', 'description']);
        });
    }
};
