<?php
namespace App\Services;

use App\Models\Employee;
use App\Models\Overtime;
use App\Models\SalaryComponent;

class PayrollCalculationService
{
    /**
     * PTKP (Penghasilan Tidak Kena Pajak) 2025+
     */
    private const PTKP = [
        'TK/0' => 54000000,
        'TK/1' => 58500000,
        'TK/2' => 63000000,
        'TK/3' => 67500000,
        'K/0'  => 58500000,
        'K/1'  => 63000000,
        'K/2'  => 67500000,
        'K/3'  => 72000000,
    ];

    /**
     * BPJS Rates
     */
    private const BPJS_KES_EMPLOYEE   = 0.01;    // 1%
    private const BPJS_KES_COMPANY    = 0.04;    // 4%
    private const BPJS_JHT_EMPLOYEE   = 0.02;    // 2%
    private const BPJS_JHT_COMPANY    = 0.037;   // 3.7%
    private const BPJS_JP_EMPLOYEE    = 0.01;    // 1%
    private const BPJS_JP_COMPANY     = 0.02;    // 2%
    private const BPJS_JKK            = 0.0024;  // 0.24% (company)
    private const BPJS_JKM            = 0.003;   // 0.3% (company)
    private const BPJS_KES_MAX_SALARY = 12000000; // Batas atas BPJS Kesehatan
    private const BPJS_JP_MAX_SALARY  = 10042300; // Batas atas Jaminan Pensiun (2025)

    /**
     * Calculate full payroll for an employee in a given period.
     */
    public function calculate(Employee $employee, string $period): array
    {
        $basicSalary = $employee->position?->salary_min ?? 0;
        $taxStatus = $employee->tax_status ?? 'TK/0';

        // 1. Calculate allowances
        $allowancesDetail = $this->calculateComponents($employee, 'allowance', $basicSalary);
        $totalAllowances = array_sum(array_column($allowancesDetail, 'amount'));

        // 2. Calculate overtime
        $overtimeAmount = $this->calculateOvertime($employee, $period, $basicSalary);

        // 3. Gross salary (before deductions)
        $grossSalary = $basicSalary + $totalAllowances + $overtimeAmount;

        // 4. Calculate BPJS
        $bpjs = $this->calculateBPJS($grossSalary);

        // 5. Custom deductions (non-BPJS)
        $deductionsDetail = $this->calculateComponents($employee, 'deduction', $basicSalary);
        $totalDeductions = array_sum(array_column($deductionsDetail, 'amount'));

        // 6. Calculate PPh 21 (annual → monthly)
        $pph21 = $this->calculatePPh21($grossSalary, $bpjs, $taxStatus);

        // 7. Net salary
        $totalBpjsEmployee = $bpjs['kes_employee'] + $bpjs['jht_employee'] + $bpjs['jp_employee'];
        $netSalary = $grossSalary - $totalBpjsEmployee - $totalDeductions - $pph21;

        return [
            'basic_salary'       => round($basicSalary),
            'gross_salary'       => round($grossSalary),
            'allowances'         => round($totalAllowances),
            'allowances_detail'  => $allowancesDetail,
            'overtime'           => round($overtimeAmount),
            'deductions'         => round($totalDeductions + $totalBpjsEmployee + $pph21),
            'deductions_detail'  => $deductionsDetail,
            'bpjs_kes_employee'  => round($bpjs['kes_employee']),
            'bpjs_kes_company'   => round($bpjs['kes_company']),
            'bpjs_jht_employee'  => round($bpjs['jht_employee']),
            'bpjs_jht_company'   => round($bpjs['jht_company']),
            'bpjs_jp_employee'   => round($bpjs['jp_employee']),
            'bpjs_jp_company'    => round($bpjs['jp_company']),
            'bpjs_jkk'           => round($bpjs['jkk']),
            'bpjs_jkm'           => round($bpjs['jkm']),
            'pph21'              => round($pph21),
            'net_salary'         => round($netSalary),
            'tax_status'         => $taxStatus,
        ];
    }

    /**
     * Calculate salary components (allowance or deduction) for an employee.
     */
    private function calculateComponents(Employee $employee, string $type, float $basicSalary): array
    {
        $components = SalaryComponent::active()->where('type', $type)->get();
        $employeeOverrides = $employee->salaryComponents->keyBy('id');
        $result = [];

        foreach ($components as $comp) {
            $override = $employeeOverrides->get($comp->id);
            $amount = $override?->pivot?->custom_amount ?? $comp->amount;

            if ($comp->is_percentage) {
                $amount = $basicSalary * ($amount / 100);
            }

            $result[] = [
                'name'   => $comp->name,
                'amount' => round($amount),
            ];
        }

        return $result;
    }

    /**
     * Calculate approved overtime amount for the period.
     * Formula UU Ketenagakerjaan: Jam 1 = 1.5x, Jam 2+ = 2x per hour rate
     * Hourly rate = 1/173 * basic_salary
     */
    private function calculateOvertime(Employee $employee, string $period, float $basicSalary): float
    {
        $overtimes = Overtime::where('employee_id', $employee->id)
            ->where('status', 'approved')
            ->whereYear('date', substr($period, 0, 4))
            ->whereMonth('date', substr($period, 5, 2))
            ->get();

        if ($overtimes->isEmpty()) return 0;

        $hourlyRate = $basicSalary / 173;
        $totalAmount = 0;

        foreach ($overtimes as $ot) {
            $hours = $ot->duration_hours;
            if ($hours <= 0) continue;

            // First hour at 1.5x
            $firstHour = min($hours, 1);
            $remainingHours = max($hours - 1, 0);

            $totalAmount += ($firstHour * 1.5 * $hourlyRate) + ($remainingHours * 2 * $hourlyRate);
        }

        return $totalAmount;
    }

    /**
     * Calculate BPJS contributions.
     */
    private function calculateBPJS(float $grossSalary): array
    {
        // BPJS Kesehatan - capped at max salary
        $bpjsKesSalary = min($grossSalary, self::BPJS_KES_MAX_SALARY);

        // BPJS JP - capped at max salary
        $bpjsJpSalary = min($grossSalary, self::BPJS_JP_MAX_SALARY);

        return [
            'kes_employee'  => $bpjsKesSalary * self::BPJS_KES_EMPLOYEE,
            'kes_company'   => $bpjsKesSalary * self::BPJS_KES_COMPANY,
            'jht_employee'  => $grossSalary * self::BPJS_JHT_EMPLOYEE,
            'jht_company'   => $grossSalary * self::BPJS_JHT_COMPANY,
            'jp_employee'   => $bpjsJpSalary * self::BPJS_JP_EMPLOYEE,
            'jp_company'    => $bpjsJpSalary * self::BPJS_JP_COMPANY,
            'jkk'           => $grossSalary * self::BPJS_JKK,
            'jkm'           => $grossSalary * self::BPJS_JKM,
        ];
    }

    /**
     * Calculate PPh 21 using progressive tax rates (UU HPP).
     * Annualized calculation, then divided by 12.
     */
    private function calculatePPh21(float $grossSalary, array $bpjs, string $taxStatus): float
    {
        // Monthly deductible: biaya jabatan (5% max 500k) + BPJS employee portions
        $biayaJabatan = min($grossSalary * 0.05, 500000);
        $bpjsEmployee = $bpjs['kes_employee'] + $bpjs['jht_employee'] + $bpjs['jp_employee'];

        $monthlyTaxable = $grossSalary - $biayaJabatan - $bpjsEmployee;
        $annualTaxable = $monthlyTaxable * 12;

        // Subtract PTKP
        $ptkp = self::PTKP[$taxStatus] ?? self::PTKP['TK/0'];
        $pkp = max($annualTaxable - $ptkp, 0);

        if ($pkp <= 0) return 0;

        // Progressive tax rates (UU HPP 2025+)
        $annualTax = $this->progressiveTax($pkp);

        // Monthly PPh 21
        return $annualTax / 12;
    }

    /**
     * Progressive tax calculation (UU HPP tarif 2025+).
     */
    private function progressiveTax(float $pkp): float
    {
        $brackets = [
            [60000000, 0.05],    // 0 - 60 juta: 5%
            [190000000, 0.15],   // 60 - 250 juta: 15%
            [250000000, 0.25],   // 250 - 500 juta: 25%
            [4500000000, 0.30],  // 500 juta - 5 miliar: 30%
            [PHP_FLOAT_MAX, 0.35], // > 5 miliar: 35%
        ];

        $tax = 0;
        $remaining = $pkp;

        foreach ($brackets as [$limit, $rate]) {
            if ($remaining <= 0) break;
            $taxable = min($remaining, $limit);
            $tax += $taxable * $rate;
            $remaining -= $taxable;
        }

        return $tax;
    }
}
