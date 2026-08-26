<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Department;
use App\Models\Position;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\PositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected string $token;
    protected array $headers;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, DepartmentSeeder::class, PositionSeeder::class]);

        $this->user = User::factory()->create();
        $this->user->assignRole('admin');
        $this->token = $this->user->createToken('test')->plainTextToken;
        $this->headers = ['Authorization' => "Bearer {$this->token}"];
    }

    public function test_can_list_employees(): void
    {
        $response = $this->withHeaders($this->headers)
            ->getJson('/api/employees');

        $response->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_can_create_an_employee(): void
    {
        $department = Department::first();
        $position = Position::first();

        $response = $this->withHeaders($this->headers)
            ->postJson('/api/employees', [
                'first_name' => 'John',
                'last_name' => 'Doe',
                'email' => 'john@example.com',
                'hire_date' => '2026-01-15',
                'department_id' => $department->id,
                'position_id' => $position->id,
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['id', 'employee_id', 'first_name', 'last_name']]);
    }

    public function test_cannot_create_employee_without_required_fields(): void
    {
        $response = $this->withHeaders($this->headers)
            ->postJson('/api/employees', []);

        $response->assertStatus(422);
    }

    public function test_can_show_an_employee(): void
    {
        $department = Department::first();
        $position = Position::first();

        $createResponse = $this->withHeaders($this->headers)
            ->postJson('/api/employees', [
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'email' => 'jane@example.com',
                'hire_date' => '2026-02-01',
                'department_id' => $department->id,
                'position_id' => $position->id,
            ]);

        $employeeId = $createResponse->json('data.id');

        $response = $this->withHeaders($this->headers)
            ->getJson("/api/employees/{$employeeId}");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_can_update_an_employee(): void
    {
        $department = Department::first();
        $position = Position::first();

        $createResponse = $this->withHeaders($this->headers)
            ->postJson('/api/employees', [
                'first_name' => 'Bob',
                'last_name' => 'Marley',
                'email' => 'bob@example.com',
                'hire_date' => '2026-03-01',
                'department_id' => $department->id,
                'position_id' => $position->id,
            ]);

        $employeeId = $createResponse->json('data.id');

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/employees/{$employeeId}", [
                'first_name' => 'Robert',
                'last_name' => 'Marley',
                'hire_date' => '2026-03-01',
                'employee_id' => $createResponse->json('data.employee_id'),
                'status' => 'active',
            ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.first_name', 'Robert');
    }

    public function test_can_delete_an_employee(): void
    {
        $department = Department::first();
        $position = Position::first();

        $createResponse = $this->withHeaders($this->headers)
            ->postJson('/api/employees', [
                'first_name' => 'Delete',
                'last_name' => 'Me',
                'email' => 'delete@example.com',
                'hire_date' => '2026-04-01',
                'department_id' => $department->id,
                'position_id' => $position->id,
            ]);

        $employeeId = $createResponse->json('data.id');

        $response = $this->withHeaders($this->headers)
            ->deleteJson("/api/employees/{$employeeId}");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }
}
