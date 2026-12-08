<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::where('email', 'admin@hmtpunisba.or.id')->first();

        if ($user) {
            // Password tidak pernah ditimpa saat seed ulang; kalau ditimpa,
            // password yang sudah diganti lewat menu Akun akan balik ke bawaan.
            return;
        }

        if (app()->isProduction() && ! env('ADMIN_PASSWORD')) {
            throw new \RuntimeException('ADMIN_PASSWORD wajib diisi di .env sebelum seeding di produksi.');
        }

        // Tanpa ADMIN_PASSWORD dibuat acak: password bawaan yang tertulis di repo
        // publik sama saja dengan tidak punya password.
        $password = env('ADMIN_PASSWORD') ?: Str::password(16);

        User::create([
            'name' => 'Admin HMTP UNISBA',
            'email' => 'admin@hmtpunisba.or.id',
            'password' => Hash::make($password),
            'is_admin' => true,
        ]);

        if (! env('ADMIN_PASSWORD')) {
            $this->command?->warn("Password admin dibuat acak: {$password} — catat sekarang, ganti lewat menu Akun.");
        }
    }
}
