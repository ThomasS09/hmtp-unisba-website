<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cabinet extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'period',
        'logo_path',
        'name_meaning',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // logo_url ikut di setiap respons kabinet supaya UI cukup memakai satu field.
    protected $appends = ['logo_url'];

    public function members(): HasMany
    {
        return $this->hasMany(Member::class)->orderBy('sort_order');
    }

    public function programs(): HasMany
    {
        return $this->hasMany(Program::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * URL publik logo kabinet (null kalau belum diunggah).
     */
    public function getLogoUrlAttribute(): ?string
    {
        return $this->logo_path ? asset('storage/' . $this->logo_path) : null;
    }
}
