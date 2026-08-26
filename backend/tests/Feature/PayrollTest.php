<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Department;
use App\Models\Position;
use App\Models\Employee;
use App\Models\Payroll;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\PositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PayrollTest extends TestCase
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

    public function test_can_list_payrolls(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/payrolls');

        $response->assertStatus(200);
    }

    public function test_can_generate_payroll(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_cannot_generate_duplicate_period(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_can_pay_a_payroll(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $payroll = Payroll::first();

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/payrolls/{$payroll->id}/pay");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_cannot_pay_already_paid_payroll(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $payroll = Payroll::first();

        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/payrolls/{$payroll->id}/pay");

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->putJson("/api/payrolls/{$payroll->id}/pay");

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_can_delete_draft_payroll(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $payroll = Payroll::first();

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->deleteJson("/api/payrolls/{$payroll->id}");

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_cannot_delete_paid_payroll(): void
    {
        $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/payrolls/generate', [
                'period' => '2026-07',
            ]);

        $payroll = Payroll::first();
        $payroll->update(['status' => 'paid', 'payment_date' => now()]);

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->deleteJson("/api/payrolls/{$payroll->id}");

        $response->assertStatus(400)
            ->assertJson(['success' => false]);
    }

    public function test_rejects_payroll_without_auth(): void
    {
        $response = $this->getJson('/api/payrolls');
        $response->assertStatus(401);
    }
}
