<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SalaryComponent;

class SalaryComponentSeeder extends Seeder
{
    public function run(): void
    {
        $components = [
            ['name' => 'Tunjangan Transportasi', 'type' => 'allowance', 'amount' => 500000, 'is_percentage' => false, 'is_taxable' => true],
            ['name' => 'Tunjangan Makan', 'type' => 'allowance', 'amount' => 500000, 'is_percentage' => false, 'is_taxable' => true],
            ['name' => 'Tunjangan Jabatan', 'type' => 'allowance', 'amount' => 10, 'is_percentage' => true, 'is_taxable' => true],
            ['name' => 'Tunjangan Komunikasi', 'type' => 'allowance', 'amount' => 200000, 'is_percentage' => false, 'is_taxable' => true],
        ];

        foreach ($components as $comp) {
            SalaryComponent::firstOrCreate(['name' => $comp['name']], $comp);
        }
    }
}
