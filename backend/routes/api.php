<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\LeaveController;
use App\Http\Controllers\Api\OffboardingController;
use App\Http\Controllers\Api\OvertimeController;
use App\Http\Controllers\Api\PayrollController;
use App\Http\Controllers\Api\PositionController;
use App\Http\Controllers\Api\RecruitmentController;
use App\Http\Controllers\Api\SalaryComponentController;
use App\Http\Controllers\Api\WorkShiftController;
use Illuminate\Support\Facades\Route;

// === ROUTE PUBLIC ===
Route::post('/auth/login', [AuthController::class, 'login']);

// === ROUTE PROTECTED (SANCTUM) ===
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats'])
        ->middleware('permission:view-dashboard');

    // Employees
    Route::get('/employees', [EmployeeController::class, 'index'])
        ->middleware('permission:view-employees');
    Route::post('/employees', [EmployeeController::class, 'store'])
        ->middleware('permission:create-employees');
    Route::get('/employees/{employee}', [EmployeeController::class, 'show'])
        ->middleware('permission:view-employees');
    Route::put('/employees/{employee}', [EmployeeController::class, 'update'])
        ->middleware('permission:edit-employees');
    Route::delete('/employees/{employee}', [EmployeeController::class, 'destroy'])
        ->middleware('permission:delete-employees');

    // Departments
    Route::get('/departments', [DepartmentController::class, 'index'])
        ->middleware('permission:view-departments');
    Route::post('/departments', [DepartmentController::class, 'store'])
        ->middleware('permission:manage-departments');
    Route::put('/departments/{department}', [DepartmentController::class, 'update'])
        ->middleware('permission:manage-departments');
    Route::delete('/departments/{department}', [DepartmentController::class, 'destroy'])
        ->middleware('permission:manage-departments');

    // Positions
    Route::get('/positions', [PositionController::class, 'index'])
        ->middleware('permission:view-positions');
    Route::post('/positions', [PositionController::class, 'store'])
        ->middleware('permission:manage-positions');
    Route::put('/positions/{position}', [PositionController::class, 'update'])
        ->middleware('permission:manage-positions');
    Route::delete('/positions/{position}', [PositionController::class, 'destroy'])
        ->middleware('permission:manage-positions');

    // Attendance (self-service — no extra permission required)
    Route::prefix('attendance')->group(function () {
        Route::post('/clock-in', [AttendanceController::class, 'clockIn']);
        Route::post('/clock-out', [AttendanceController::class, 'clockOut']);
        Route::get('/my', [AttendanceController::class, 'myAttendance']);
        Route::get('/report', [AttendanceController::class, 'report'])
            ->middleware('permission:manage-attendance');
    });

    // Leave
    Route::prefix('leaves')->group(function () {
        Route::get('/', [LeaveController::class, 'index'])
            ->middleware('permission:approve-leaves');
        Route::post('/', [LeaveController::class, 'store']);
        Route::get('/my', [LeaveController::class, 'myLeaves']);
        Route::put('/{leave}/approve', [LeaveController::class, 'approve'])
            ->middleware('permission:approve-leaves');
        Route::put('/{leave}/reject', [LeaveController::class, 'reject'])
            ->middleware('permission:approve-leaves');
    });

    // Payroll
    Route::prefix('payrolls')->group(function () {
        Route::get('/my', [PayrollController::class, 'myPayrolls']);
        Route::get('/my/{payroll}/pdf', [PayrollController::class, 'myDownloadPdf']);
        Route::get('/', [PayrollController::class, 'index'])
            ->middleware('permission:view-payroll');
        Route::get('/{payroll}', [PayrollController::class, 'show'])
            ->middleware('permission:view-payroll');
        Route::post('/generate', [PayrollController::class, 'generate'])
            ->middleware('permission:manage-payroll');
        Route::put('/pay-all', [PayrollController::class, 'payAll'])
            ->middleware('permission:manage-payroll');
        Route::put('/{payroll}/pay', [PayrollController::class, 'pay'])
            ->middleware('permission:manage-payroll');
        Route::get('/{payroll}/pdf', [PayrollController::class, 'downloadPdf'])
            ->middleware('permission:view-payroll');
        Route::delete('/{payroll}', [PayrollController::class, 'destroy'])
            ->middleware('permission:manage-payroll');
    });

    // Salary Components
    Route::prefix('salary-components')->middleware('permission:manage-salary-components')->group(function () {
        Route::get('/', [SalaryComponentController::class, 'index']);
        Route::post('/', [SalaryComponentController::class, 'store']);
        Route::put('/{salaryComponent}', [SalaryComponentController::class, 'update']);
        Route::delete('/{salaryComponent}', [SalaryComponentController::class, 'destroy']);
    });

    // Work Shifts
    Route::prefix('work-shifts')->group(function () {
        Route::get('/', [WorkShiftController::class, 'index']);
        Route::post('/', [WorkShiftController::class, 'store'])->middleware('permission:manage-shifts');
        Route::put('/{workShift}', [WorkShiftController::class, 'update'])->middleware('permission:manage-shifts');
        Route::delete('/{workShift}', [WorkShiftController::class, 'destroy'])->middleware('permission:manage-shifts');
    });

    // Overtime
    Route::prefix('overtimes')->group(function () {
        Route::get('/', [OvertimeController::class, 'index'])->middleware('permission:approve-overtime');
        Route::get('/my', [OvertimeController::class, 'myOvertimes']);
        Route::post('/', [OvertimeController::class, 'store']);
        Route::put('/{overtime}/approve', [OvertimeController::class, 'approve'])->middleware('permission:approve-overtime');
        Route::put('/{overtime}/reject', [OvertimeController::class, 'reject'])->middleware('permission:approve-overtime');
    });

    // Recruitment
    Route::prefix('recruitment')->middleware('permission:manage-recruitment')->group(function () {
        Route::get('/vacancies', [RecruitmentController::class, 'vacancies']);
        Route::post('/vacancies', [RecruitmentController::class, 'storeVacancy']);
        Route::put('/vacancies/{vacancy}', [RecruitmentController::class, 'updateVacancy']);
        Route::delete('/vacancies/{vacancy}', [RecruitmentController::class, 'destroyVacancy']);
        Route::get('/applicants', [RecruitmentController::class, 'applicants']);
        Route::post('/applicants', [RecruitmentController::class, 'storeApplicant']);
        Route::put('/applicants/{applicant}/status', [RecruitmentController::class, 'updateApplicantStatus']);
        Route::delete('/applicants/{applicant}', [RecruitmentController::class, 'destroyApplicant']);
    });

    // Offboarding
    Route::prefix('offboardings')->middleware('permission:manage-offboarding')->group(function () {
        Route::get('/', [OffboardingController::class, 'index']);
        Route::post('/', [OffboardingController::class, 'store']);
        Route::put('/{offboarding}/checklist', [OffboardingController::class, 'updateChecklist']);
        Route::put('/{offboarding}/complete', [OffboardingController::class, 'complete']);
    });
});
