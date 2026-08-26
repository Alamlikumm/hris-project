<?php
namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'Technology', 'code' => 'TECH'],
            ['name' => 'Product', 'code' => 'PROD'],
            ['name' => 'Design', 'code' => 'DSG'],
            ['name' => 'Data & Analytics', 'code' => 'DATA'],
            ['name' => 'Human Resources', 'code' => 'HR'],
            ['name' => 'Finance', 'code' => 'FIN'],
            ['name' => 'Marketing & Sales', 'code' => 'MKT'],
            ['name' => 'Operations', 'code' => 'OPS'],
            ['name' => 'Customer Success', 'code' => 'CS'],
        ];

        foreach ($departments as $dept) {
            Department::create($dept);
        }
    }
}