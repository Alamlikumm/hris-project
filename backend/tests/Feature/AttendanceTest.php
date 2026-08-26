<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Department;
use App\Models\Position;
use App\Models\Employee;
use App\Models\Attendance;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\PositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AttendanceTest extends TestCase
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

    public function test_can_clock_in(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['id', 'date', 'clock_in', 'status']]);
    }

    public function test_cannot_clock_in_twice(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_can_clock_out(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-out');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['id', 'clock_in', 'clock_out']]);
    }

    public function test_cannot_clock_out_without_clock_in(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-out');

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_cannot_clock_out_twice(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-out');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-out');

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_can_view_my_attendance(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/attendance/clock-in');

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/attendance/my');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data']);
    }

    public function test_rejects_attendance_without_auth(): void
    {
        $response = $this->getJson('/api/attendance/my');
        $response->assertStatus(401);
    }

    public function test_can_view_attendance_report(): void
    {
        Attendance::create([
            'employee_id' => $this->employee->id,
            'date' => now()->format('Y-m-d'),
            'clock_in' => '08:00:00',
            'clock_out' => '17:00:00',
            'status' => 'present',
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/attendance/report');

        $response->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data']);
    }

    public function test_cannot_clock_in_without_employee_record(): void
    {
        $userNoEmployee = User::factory()->create();
        $token = $userNoEmployee->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/attendance/clock-in');

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }
}
