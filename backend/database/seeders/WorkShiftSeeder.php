<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\WorkShift;

class WorkShiftSeeder extends Seeder
{
    public function run(): void
    {
        $shifts = [
            ['name' => 'Shift Pagi', 'start_time' => '08:00', 'end_time' => '17:00', 'is_default' => true],
            ['name' => 'Shift Siang', 'start_time' => '14:00', 'end_time' => '22:00', 'is_default' => false],
            ['name' => 'Shift Malam', 'start_time' => '22:00', 'end_time' => '06:00', 'is_default' => false],
        ];

        foreach ($shifts as $shift) {
            WorkShift::firstOrCreate(['name' => $shift['name']], $shift);
        }
    }
}
