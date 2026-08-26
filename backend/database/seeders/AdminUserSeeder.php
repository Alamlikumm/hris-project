<?php
namespace Database\Seeders;

use App\Models\User;
use App\Models\Employee;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Admin HRIS',
            'email' => 'admin@hris.com',
            'password' => bcrypt('admin123'),
        ]);
        $admin->assignRole('admin');

        Employee::create([
            'employee_id' => 'ADM-001',
            'user_id' => $admin->id,
            'first_name' => 'Admin',
            'last_name' => 'HRIS',
            'hire_date' => now()->subYear(),
            'status' => 'active',
        ]);
    }
}