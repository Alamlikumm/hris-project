<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payroll extends Model
{
    protected $fillable = [
        'employee_id', 'period', 'basic_salary', 'gross_salary',
        'allowances', 'deductions', 'overtime',
        'bpjs_kes_employee', 'bpjs_kes_company',
        'bpjs_jht_employee', 'bpjs_jht_company',
        'bpjs_jp_employee', 'bpjs_jp_company',
        'bpjs_jkk', 'bpjs_jkm', 'pph21',
        'net_salary', 'payment_date', 'status', 'tax_status',
        'allowances_detail', 'deductions_detail',
    ];

    protected function casts(): array
    {
        return [
            'payment_date' => 'date',
            'allowances_detail' => 'array',
            'deductions_detail' => 'array',
            'basic_salary' => 'float',
            'gross_salary' => 'float',
            'allowances' => 'float',
            'deductions' => 'float',
            'overtime' => 'float',
            'bpjs_kes_employee' => 'float',
            'bpjs_kes_company' => 'float',
            'bpjs_jht_employee' => 'float',
            'bpjs_jht_company' => 'float',
            'bpjs_jp_employee' => 'float',
            'bpjs_jp_company' => 'float',
            'bpjs_jkk' => 'float',
            'bpjs_jkm' => 'float',
            'pph21' => 'float',
            'net_salary' => 'float',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}