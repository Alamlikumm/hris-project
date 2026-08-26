<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Role::firstOrCreate(['name' => 'admin']);
        $hr = Role::firstOrCreate(['name' => 'hr']);
        $employee = Role::firstOrCreate(['name' => 'employee']);

        $permissions = [
            'view-employees', 'create-employees', 'edit-employees', 'delete-employees',
            'view-attendance', 'manage-attendance',
            'view-leaves', 'approve-leaves',
            'view-payroll', 'manage-payroll',
            'view-departments', 'manage-departments',
            'view-positions', 'manage-positions',
            'view-dashboard',
            // New permissions
            'manage-shifts',
            'manage-overtime', 'approve-overtime',
            'manage-recruitment',
            'manage-offboarding',
            'manage-salary-components',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm]);
        }

        $admin->givePermissionTo(Permission::all());
        $hr->givePermissionTo([
            'view-employees', 'edit-employees',
            'view-attendance', 'manage-attendance',
            'view-leaves', 'approve-leaves',
            'view-payroll',
            'view-departments', 'view-positions',
            'view-dashboard',
            'manage-shifts', 'approve-overtime',
            'manage-recruitment', 'manage-offboarding',
        ]);
        $employee->givePermissionTo(['view-dashboard']);
    }
}