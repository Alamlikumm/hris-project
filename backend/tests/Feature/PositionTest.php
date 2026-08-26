<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Position;
use Database\Seeders\RoleSeeder;
use Database\Seeders\PositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PositionTest extends TestCase
{
    use RefreshDatabase;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, PositionSeeder::class]);
        $user = User::factory()->create();
        $user->assignRole('admin');
        $this->token = $user->createToken('test')->plainTextToken;
    }

    public function test_can_list_positions(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/positions');

        $response->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_can_create_a_position(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/positions', [
                'name' => 'Lead Developer',
                'code' => 'LEAD',
                'salary_min' => 15000000,
                'salary_max' => 25000000,
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true]);
    }

    public function test_can_update_a_position(): void
    {
        $positionId = Position::first()->id;

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/positions/{$positionId}", [
                'name' => 'Senior Engineer',
                'code' => 'SR-ENG',
                'salary_min' => 15000000,
                'salary_max' => 25000000,
            ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }
}
