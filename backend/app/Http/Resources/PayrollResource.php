<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PayrollResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'period' => $this->period,
            'basic_salary' => $this->basic_salary,
            'gross_salary' => $this->gross_salary,
            'allowances' => $this->allowances,
            'allowances_detail' => $this->allowances_detail,
            'deductions' => $this->deductions,
            'deductions_detail' => $this->deductions_detail,
            'overtime' => $this->overtime,
            'bpjs_kes_employee' => $this->bpjs_kes_employee,
            'bpjs_kes_company' => $this->bpjs_kes_company,
            'bpjs_jht_employee' => $this->bpjs_jht_employee,
            'bpjs_jht_company' => $this->bpjs_jht_company,
            'bpjs_jp_employee' => $this->bpjs_jp_employee,
            'bpjs_jp_company' => $this->bpjs_jp_company,
            'bpjs_jkk' => $this->bpjs_jkk,
            'bpjs_jkm' => $this->bpjs_jkm,
            'pph21' => $this->pph21,
            'net_salary' => $this->net_salary,
            'tax_status' => $this->tax_status,
            'payment_date' => $this->payment_date?->format('Y-m-d'),
            'status' => $this->status,
            'employee' => $this->whenLoaded('employee', fn() => new EmployeeResource($this->employee)),
        ];
    }
}
