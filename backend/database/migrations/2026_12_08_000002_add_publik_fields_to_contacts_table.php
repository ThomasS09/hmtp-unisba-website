<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tiga teks yang dulu ditulis mati di frontend (nomor WhatsApp humas, tautan
 * Google Form, alamat sekretariat) sekarang ikut tabel kontak supaya bisa
 * diganti pengurus dari dashboard.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contacts', function (Blueprint $table) {
            $table->string('whatsapp', 30)->nullable()->after('email');
            $table->string('google_form')->nullable()->after('whatsapp');
            $table->text('address')->nullable()->after('google_form');
        });
    }

    public function down(): void
    {
        Schema::table('contacts', function (Blueprint $table) {
            $table->dropColumn(['whatsapp', 'google_form', 'address']);
        });
    }
};
