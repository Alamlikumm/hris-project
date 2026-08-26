<?php

namespace App\Jobs;

use App\Models\Employee;
use App\Models\Payroll;
use App\Services\PayrollCalculationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class GeneratePayrollJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 300;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public string $period
    ) {}

    /**
     * Execute the job.
     */
    public function handle(PayrollCalculationService $calculator): void
    {
        $employees = Employee::with(['position', 'salaryComponents'])
            ->where('status', 'active')
            ->get();

        foreach ($employees as $employee) {
            // Cek apakah sudah ada untuk employee ini
            if (Payroll::where('employee_id', $employee->id)->where('period', $this->period)->exists()) {
                continue;
            }

            $calc = $calculator->calculate($employee, $this->period);

            Payroll::create([
                'employee_id'       => $employee->id,
                'period'            => $this->period,
                'basic_salary'      => $calc['basic_salary'],
                'gross_salary'      => $calc['gross_salary'],
                'allowances'        => $calc['allowances'],
                'deductions'        => $calc['deductions'],
                'overtime'          => $calc['overtime'],
                'bpjs_kes_employee' => $calc['bpjs_kes_employee'],
                'bpjs_kes_company'  => $calc['bpjs_kes_company'],
                'bpjs_jht_employee' => $calc['bpjs_jht_employee'],
                'bpjs_jht_company'  => $calc['bpjs_jht_company'],
                'bpjs_jp_employee'  => $calc['bpjs_jp_employee'],
                'bpjs_jp_company'   => $calc['bpjs_jp_company'],
                'bpjs_jkk'          => $calc['bpjs_jkk'],
                'bpjs_jkm'          => $calc['bpjs_jkm'],
                'pph21'             => $calc['pph21'],
                'net_salary'        => $calc['net_salary'],
                'tax_status'        => $calc['tax_status'],
                'allowances_detail' => $calc['allowances_detail'],
                'deductions_detail' => $calc['deductions_detail'],
                'status'            => 'draft',
            ]);
        }
    }
}
