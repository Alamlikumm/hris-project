<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Department;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DepartmentTest extends TestCase
{
    use RefreshDatabase;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, DepartmentSeeder::class]);
        $user = User::factory()->create();
        $user->assignRole('admin');
        $this->token = $user->createToken('test')->plainTextToken;
    }

    public function test_can_list_departments(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/departments');

        $response->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_can_create_a_department(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/departments', [
                'name' => 'Research & Development',
                'code' => 'RND',
                'description' => 'R&D Department',
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true]);
    }

    public function test_can_update_a_department(): void
    {
        $departmentId = Department::first()->id;

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/departments/{$departmentId}", [
                'name' => 'Updated Department',
                'code' => 'UPD',
            ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_can_delete_a_department(): void
    {
        $department = Department::create([
            'name' => 'Temp Dept',
            'code' => 'TMP',
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->deleteJson("/api/departments/{$department->id}");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }
}
