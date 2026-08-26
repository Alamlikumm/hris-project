<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Http\Resources\EmployeeResource;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Spatie\Permission\Models\Role;

class EmployeeController extends Controller
{
    /**
     * Daftar semua karyawan dengan filter dan pagination.
     * GET /api/employees?search=&department_id=&status=&page=&per_page=
     */
    public function index(): AnonymousResourceCollection
    {
        $employees = Employee::with(['department', 'position', 'user'])
            ->when(request('search'), function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('employee_id', 'like', "%{$search}%");
                });
            })
            ->when(request('department_id'), fn($q, $v) => $q->where('department_id', $v))
            ->when(request('status'), fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 10));

        return EmployeeResource::collection($employees);
    }

    /**
     * Simpan karyawan baru (sekaligus buat user account).
     * POST /api/employees
     */
    public function store(StoreEmployeeRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (empty($data['employee_id'])) {
            $prefix = 'EMP';
            if (!empty($data['department_id'])) {
                $department = \App\Models\Department::find($data['department_id']);
                if ($department) {
                    $prefix = strtoupper($department->code ?: substr(preg_replace('/[^a-zA-Z0-9]/', '', $department->name), 0, 3));
                }
            }
            $year = date('Y');
            
            $lastEmp = Employee::where('employee_id', 'like', "{$prefix}-{$year}-%")->orderBy('id', 'desc')->first();
            $nextSeq = 1;
            if ($lastEmp) {
                $parts = explode('-', $lastEmp->employee_id);
                $nextSeq = (int)end($parts) + 1;
            }
            $data['employee_id'] = sprintf("%s-%s-%04d", $prefix, $year, $nextSeq);
        }

        $user = User::create([
            'name' => $data['first_name'] . ' ' . $data['last_name'],
            'email' => $data['email'],
            'password' => bcrypt('password123'),
        ]);

        $role = Role::firstOrCreate(['name' => 'employee']);
        $user->assignRole($role);

        $employeeData = array_merge($data, ['user_id' => $user->id]);
        unset($employeeData['email']);
        $employee = Employee::create($employeeData);

        return response()->json([
            'success' => true,
            'message' => 'Karyawan berhasil ditambahkan',
            'data' => new EmployeeResource($employee->load(['department', 'position', 'user']))
        ], 201);
    }

    /**
     * Detail karyawan.
     * GET /api/employees/{employee}
     */
    public function show(Employee $employee): JsonResponse
    {
        $employee->load(['department', 'position', 'user', 'attendances', 'leaves']);

        return response()->json([
            'success' => true,
            'data' => new EmployeeResource($employee)
        ]);
    }

    /**
     * Update data karyawan.
     * PUT /api/employees/{employee}
     */
    public function update(UpdateEmployeeRequest $request, Employee $employee): JsonResponse
    {
        $employee->update($request->validated());
        $employee->user->update([
            'name' => $request->first_name . ' ' . $request->last_name,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Karyawan berhasil diperbarui',
            'data' => new EmployeeResource($employee->fresh()->load(['department', 'position', 'user']))
        ]);
    }

    /**
     * Hapus karyawan (soft delete + hapus user).
     * DELETE /api/employees/{employee}
     */
    public function destroy(Employee $employee): JsonResponse
    {
        $employee->user()->delete();
        $employee->delete();

        return response()->json([
            'success' => true,
            'message' => 'Karyawan berhasil dihapus'
        ]);
    }
}