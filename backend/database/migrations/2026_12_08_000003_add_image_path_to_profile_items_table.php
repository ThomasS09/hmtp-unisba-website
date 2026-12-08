<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Foto pada kartu Timeline Sejarah: dulu dua berkas statis di frontend,
 * sekarang bisa diunggah pengurus per butir.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('profile_items', function (Blueprint $table) {
            $table->string('image_path')->nullable()->after('note');
        });
    }

    public function down(): void
    {
        Schema::table('profile_items', function (Blueprint $table) {
            $table->dropColumn('image_path');
        });
    }
};
