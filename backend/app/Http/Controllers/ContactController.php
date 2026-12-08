<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;
use App\Http\Controllers\Traits\ApiResponse;

class ContactController extends Controller
{
    use ApiResponse;

    public function index()
    {
        return $this->successResponse(Contact::first(), 'Kontak berhasil diambil.');
    }

    /**
     * Simpan kontak resmi (satu baris, dibuat kalau belum ada).
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            // URL hanya https:// — pesan galat dan tautan publik sama-sama
            // mengasumsikan skema aman.
            'website' => ['nullable', 'string', 'max:255', 'regex:/^https:\/\/[^\s]+$/i'],
            'email' => 'required|email|max:255',
            // Nomor humas boleh ditulis "+62 812-1414-1983"; frontend yang
            // merapikannya jadi tautan wa.me.
            'whatsapp' => ['nullable', 'string', 'max:30', 'regex:/^\+?[0-9][0-9\s\-()]*$/'],
            'google_form' => ['nullable', 'url:https', 'max:255'],
            'address' => 'nullable|string|max:500',
            'instagram' => 'nullable|string|max:255',
            'tiktok' => 'nullable|string|max:255',
            'youtube' => 'nullable|string|max:255',
        ], [
            'email.required' => 'Email resmi wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'website.regex' => 'Website harus berupa URL lengkap diawali https://.',
            'whatsapp.regex' => 'Nomor WhatsApp hanya boleh berisi angka, spasi, tanda hubung, dan awalan +.',
            'google_form.url' => 'Tautan Google Form harus berupa URL lengkap diawali https://.',
        ]);

        $contact = Contact::first() ?? new Contact();
        $contact->fill($validated)->save();

        return $this->successResponse($contact, 'Kontak berhasil diperbarui.');
    }
}
