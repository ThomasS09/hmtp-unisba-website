<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Aspiration;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

class AspirationControllerTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function guest_can_submit_aspiration_with_valid_data()
    {
        $aspirationData = [
            'name' => 'John Doe',
            'nim' => '1234567890',
            'category' => 'Akademik',
            'message' => 'This is a test aspiration message with sufficient length.',
        ];

        $response = $this->postJson('/api/aspirations', $aspirationData);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Aspirasi Anda berhasil dikirimkan.',
            ]);

        $this->assertDatabaseHas('aspirations', [
            'name' => 'John Doe',
            'nim' => '1234567890',
            'category' => 'Akademik',
            'status' => 'Pending',
        ]);
    }

    /** @test */
    public function aspiration_submission_fails_with_invalid_category()
    {
        $response = $this->postJson('/api/aspirations', [
            'name' => 'John Doe',
            'category' => 'InvalidCategory',
            'message' => 'This is a test message.',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['category']);
    }

    /** @test */
    public function aspiration_submission_fails_with_short_message()
    {
        $response = $this->postJson('/api/aspirations', [
            'name' => 'John Doe',
            'category' => 'Akademik',
            'message' => 'Short',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['message']);
    }

    /** @test */
    public function admin_can_view_all_aspirations()
    {
        $user = User::factory()->create(['is_admin' => true]);
        Sanctum::actingAs($user);
        Aspiration::factory()->count(3)->create();

        $response = $this->getJson('/api/aspirations');

        $response->assertStatus(200)
            ->assertJsonCount(3);
    }

    /** @test */
    public function admin_can_update_aspiration_status()
    {
        $user = User::factory()->create(['is_admin' => true]);
        Sanctum::actingAs($user);
        $aspiration = Aspiration::factory()->create(['status' => 'Pending']);

        $response = $this->patchJson("/api/aspirations/{$aspiration->id}/status", [
            'status' => 'Selesai',
        ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);

        $this->assertDatabaseHas('aspirations', [
            'id' => $aspiration->id,
            'status' => 'Selesai',
        ]);
    }

    /** @test */
    public function admin_can_delete_aspiration()
    {
        $user = User::factory()->create(['is_admin' => true]);
        Sanctum::actingAs($user);
        $aspiration = Aspiration::factory()->create();

        $response = $this->deleteJson("/api/aspirations/{$aspiration->id}");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);

        $this->assertDatabaseMissing('aspirations', [
            'id' => $aspiration->id,
        ]);
    }

    /** @test */
    public function sort_by_kolom_asal_tidak_menghasilkan_error_server()
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        Aspiration::factory()->create();

        $this->getJson('/api/aspirations?sort_by=kolom_asal')->assertStatus(200);
        $this->getJson('/api/aspirations?sort_by=status&sort_order=asc')->assertStatus(200);
    }

    /** @test */
    public function guest_cannot_access_admin_aspiration_routes()
    {
        $response = $this->getJson('/api/aspirations');
        $response->assertStatus(401);
    }

    /** @test */
    public function honeypot_yang_terisi_tidak_menyimpan_aspirasi()
    {
        $this->postJson('/api/aspirations', [
            'category' => 'Saran',
            'message' => 'Pesan bot yang mengisi kolom jebakan tersembunyi.',
            'website_url' => 'http://spam.example',
        ])->assertStatus(201);

        // Balasan sama seperti sukses supaya bot tidak belajar, tapi tidak tersimpan.
        $this->assertDatabaseCount('aspirations', 0);
    }

    /** @test */
    public function nama_anonim_tetap_divalidasi_huruf()
    {
        $this->postJson('/api/aspirations', [
            'is_anonymous' => true,
            'name' => '<script>alert(1)</script>',
            'category' => 'Saran',
            'message' => 'Pesan anonim dengan nama berisi karakter terlarang.',
        ])->assertStatus(422)->assertJsonValidationErrors('name');
    }
}
