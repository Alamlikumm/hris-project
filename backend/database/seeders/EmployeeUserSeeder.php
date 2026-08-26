<?php
namespace Database\Seeders;

use App\Models\User;
use App\Models\Employee;
use Illuminate\Database\Seeder;

class EmployeeUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::create([
            'name' => 'Karyawan 1',
            'email' => 'employee@hris.com',
            'password' => bcrypt('employee123'),
        ]);
        $user->assignRole('employee');

        $deptId = \App\Models\Department::value('id');
        $posId = \App\Models\Position::value('id');

        Employee::create([
            'employee_id' => 'EMP-001',
            'user_id' => $user->id,
            'first_name' => 'Karyawan',
            'last_name' => '1',
            'hire_date' => now()->subMonths(6),
            'status' => 'active',
            'department_id' => $deptId,
            'position_id' => $posId,
        ]);
    }
}
