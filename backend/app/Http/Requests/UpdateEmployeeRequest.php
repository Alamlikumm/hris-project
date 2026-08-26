<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEmployeeRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $employee = $this->route('employee');
        $employeeId = $employee instanceof \App\Models\Employee ? $employee->id : $employee;
        return [
            'employee_id' => 'required|string|max:30|unique:employees,employee_id,' . $employeeId . ',id',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'hire_date' => 'required|date',
            'department_id' => 'nullable|integer|exists:departments,id',
            'position_id' => 'nullable|integer|exists:positions,id',
            'status' => 'required|in:active,inactive,resigned',
        ];
    }

    public function messages(): array
    {
        return [
            'employee_id.unique' => 'NIP sudah digunakan',
            'status.in' => 'Status harus active, inactive, atau resigned',
        ];
    }
}