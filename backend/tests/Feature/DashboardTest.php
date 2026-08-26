<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\PositionSeeder;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([
            RoleSeeder::class,
            DepartmentSeeder::class,
            PositionSeeder::class,
            AdminUserSeeder::class,
        ]);

        $admin = User::where('email', 'admin@hris.com')->first();
        $this->token = $admin->createToken('test')->plainTextToken;
    }

    public function test_returns_dashboard_stats(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->getJson('/api/dashboard/stats');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'total_employees',
                    'present_today',
                    'pending_leaves',
                    'monthly_payroll',
                    'attendance_chart',
                ],
            ]);
    }

    public function test_rejects_dashboard_access_without_auth(): void
    {
        $response = $this->getJson('/api/dashboard/stats');
        $response->assertStatus(401);
    }
}
