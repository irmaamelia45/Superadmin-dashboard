<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperadminAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_login_and_receive_token(): void
    {
        User::factory()->create([
            'name' => 'Super Admin',
            'email' => 'superadmin@example.test',
            'password' => 'password123',
            'role' => 'superadmin',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'superadmin@example.test',
            'password' => 'password123',
        ]);

        $response
            ->assertOk()
            ->assertJsonStructure([
                'message',
                'token_type',
                'access_token',
                'user' => ['id', 'name', 'email', 'role'],
            ]);
    }

    public function test_non_superadmin_login_is_rejected(): void
    {
        User::factory()->create([
            'name' => 'Admin Marketing',
            'email' => 'admin-marketing@example.test',
            'password' => 'password123',
            'role' => 'admin',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin-marketing@example.test',
            'password' => 'password123',
        ]);

        $response->assertForbidden();
    }

    public function test_protected_route_requires_token(): void
    {
        $response = $this->getJson('/api/dashboard/stats');

        $response->assertUnauthorized();
    }
}
