<?php

namespace App\Http\Controllers;

use App\Models\ProfileItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use App\Http\Controllers\Traits\ApiResponse;

class ProfileItemController extends Controller
{
    use ApiResponse;

    /** Batas ukuran foto butir (KB). */
    private const IMAGE_MAX_KB = 4096;

    public function index(Request $request)
    {
        $items = ProfileItem::when($request->type, fn ($q, $t) => $q->where('type', $t))
            ->orderBy('type')
            ->orderBy('sort_order')
            ->orderBy('id') // penentu urutan terakhir: sort_order kosong tidak bikin acak
            ->get();

        return $this->successResponse($items, 'Profil berhasil diambil.');
    }

    public function store(Request $request)
    {
        $validated = $this->validateItem($request);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('timeline', 'public');
        }
        unset($validated['image']);

        $item = ProfileItem::create($validated);

        return $this->successResponse($item, 'Butir profil berhasil ditambahkan.', 201);
    }

    public function update(Request $request, $id)
    {
        $item = ProfileItem::find($id);

        if (! $item) {
            return $this->notFoundResponse('Butir profil tidak ditemukan');
        }

        $validated = $this->validateItem($request);

        if ($request->hasFile('image')) {
            if ($item->image_path) {
                Storage::disk('public')->delete($item->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('timeline', 'public');
        }
        unset($validated['image']);

        $item->update($validated);

        return $this->successResponse($item, 'Butir profil berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $item = ProfileItem::find($id);

        if (! $item) {
            return $this->notFoundResponse('Butir profil tidak ditemukan');
        }

        if ($item->image_path) {
            Storage::disk('public')->delete($item->image_path);
        }

        $item->delete();

        return $this->successResponse(null, 'Butir profil berhasil dihapus.');
    }

    private function validateItem(Request $request): array
    {
        $validated = $request->validate([
            'type' => 'required|string|in:' . implode(',', ProfileItem::TYPES),
            'body' => 'required|string|min:5|max:2000',
            // Dipakai butir berstruktur (timeline & elemen logo); butir teks biasa boleh kosong.
            'heading' => 'nullable|string|max:120',
            'subheading' => 'nullable|string|max:160',
            'note' => 'nullable|string|max:200',
            'sort_order' => 'nullable|integer|min:0',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:' . self::IMAGE_MAX_KB,
        ], [
            'type.required' => 'Jenis butir wajib dipilih.',
            'type.in' => 'Jenis butir tidak valid.',
            'body.required' => 'Isi butir wajib diisi.',
            'body.min' => 'Isi butir minimal 5 karakter.',
            'body.max' => 'Isi butir maksimal 2000 karakter.',
            'image.image' => 'Foto harus berupa gambar.',
            'image.mimes' => 'Foto harus berformat jpg, jpeg, png, atau webp.',
            'image.max' => 'Ukuran foto maksimal 4 MB.',
        ]);

        // Butir berstruktur tampil sebagai kartu; tanpa judul kartunya kosong.
        if (in_array($validated['type'], ['timeline', 'logo-elemen'], true) && blank($validated['heading'] ?? null)) {
            throw ValidationException::withMessages(['heading' => 'Judul wajib diisi untuk jenis butir ini.']);
        }

        return $validated;
    }
}
