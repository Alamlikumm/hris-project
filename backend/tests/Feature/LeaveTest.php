<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Department;
use App\Models\Position;
use App\Models\Employee;
use App\Models\Leave;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\PositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeaveTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Employee $employee;
    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, DepartmentSeeder::class, PositionSeeder::class]);

        $department = Department::first();
        $position = Position::first();

        $this->user = User::factory()->create();
        $this->user->assignRole('admin');
        $this->token = $this->user->createToken('test')->plainTextToken;

        $this->employee = Employee::create([
            'employee_id' => 'TCH-2026-0001',
            'user_id' => $this->user->id,
            'department_id' => $department->id,
            'position_id' => $position->id,
            'first_name' => 'Test',
            'last_name' => 'User',
            'hire_date' => '2026-01-01',
            'status' => 'active',
        ]);
    }

    public function test_can_list_leaves(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/leaves');

        $response->assertStatus(200);
    }

    public function test_can_create_a_leave(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', [
                'type' => 'annual',
                'start_date' => now()->addDays(1)->format('Y-m-d'),
                'end_date' => now()->addDays(3)->format('Y-m-d'),
                'reason' => 'Cuti tahunan untuk liburan keluarga',
            ]);

        $response->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['id', 'type', 'status', 'total_days']]);
    }

    public function test_cannot_create_leave_without_required_fields(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', []);

        $response->assertStatus(422);
    }

    public function test_can_view_my_leaves(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', [
                'type' => 'sick',
                'start_date' => now()->addDays(1)->format('Y-m-d'),
                'end_date' => now()->addDays(1)->format('Y-m-d'),
                'reason' => 'Istirahat karena sakit demam',
            ]);

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/leaves/my');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data']);
    }

    public function test_can_approve_a_leave(): void
    {
        $createResponse = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', [
                'type' => 'personal',
                'start_date' => now()->addDays(1)->format('Y-m-d'),
                'end_date' => now()->addDays(2)->format('Y-m-d'),
                'reason' => 'Keperluan pribadi mendesak',
            ]);

        $leaveId = $createResponse->json('data.id');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/leaves/{$leaveId}/approve");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_can_reject_a_leave(): void
    {
        $createResponse = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', [
                'type' => 'other',
                'start_date' => now()->addDays(1)->format('Y-m-d'),
                'end_date' => now()->addDays(1)->format('Y-m-d'),
                'reason' => 'Ada acara keluarga besar',
            ]);

        $leaveId = $createResponse->json('data.id');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/leaves/{$leaveId}/reject");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_cannot_approve_already_processed_leave(): void
    {
        $createResponse = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/leaves', [
                'type' => 'annual',
                'start_date' => now()->addDays(1)->format('Y-m-d'),
                'end_date' => now()->addDays(1)->format('Y-m-d'),
                'reason' => 'Liburan akhir pekan panjang',
            ]);

        $leaveId = $createResponse->json('data.id');

        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/leaves/{$leaveId}/approve");

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/leaves/{$leaveId}/approve");

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_rejects_leaves_without_auth(): void
    {
        $response = $this->getJson('/api/leaves');
        $response->assertStatus(401);
    }
}
