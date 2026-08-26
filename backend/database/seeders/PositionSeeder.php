<?php
namespace Database\Seeders;

use App\Models\Position;
use Illuminate\Database\Seeder;

class PositionSeeder extends Seeder
{
    public function run(): void
    {
        $positions = [
            ['name' => 'Chief Executive Officer', 'code' => 'CEO', 'salary_min' => 50000000, 'salary_max' => 150000000],
            ['name' => 'Engineering Manager', 'code' => 'EM', 'salary_min' => 25000000, 'salary_max' => 50000000],
            ['name' => 'Senior Software Engineer', 'code' => 'SSE', 'salary_min' => 15000000, 'salary_max' => 30000000],
            ['name' => 'Software Engineer', 'code' => 'SE', 'salary_min' => 7000000, 'salary_max' => 18000000],
            ['name' => 'QA Engineer', 'code' => 'QA', 'salary_min' => 6000000, 'salary_max' => 15000000],
            ['name' => 'Product Manager', 'code' => 'PM', 'salary_min' => 15000000, 'salary_max' => 35000000],
            ['name' => 'UI/UX Designer', 'code' => 'UX', 'salary_min' => 8000000, 'salary_max' => 20000000],
            ['name' => 'Data Analyst', 'code' => 'DA', 'salary_min' => 8000000, 'salary_max' => 20000000],
            ['name' => 'HR Manager', 'code' => 'HRM', 'salary_min' => 15000000, 'salary_max' => 30000000],
            ['name' => 'HR Staff', 'code' => 'HRS', 'salary_min' => 5000000, 'salary_max' => 10000000],
            ['name' => 'Finance Manager', 'code' => 'FM', 'salary_min' => 15000000, 'salary_max' => 30000000],
            ['name' => 'Finance Staff', 'code' => 'FS', 'salary_min' => 5000000, 'salary_max' => 10000000],
            ['name' => 'Marketing Manager', 'code' => 'MM', 'salary_min' => 15000000, 'salary_max' => 30000000],
            ['name' => 'Digital Marketer', 'code' => 'DM', 'salary_min' => 6000000, 'salary_max' => 15000000],
            ['name' => 'Operations Manager', 'code' => 'OM', 'salary_min' => 15000000, 'salary_max' => 30000000],
            ['name' => 'Customer Success Manager', 'code' => 'CSM', 'salary_min' => 10000000, 'salary_max' => 25000000],
        ];

        foreach ($positions as $pos) {
            Position::create($pos);
        }
    }
}