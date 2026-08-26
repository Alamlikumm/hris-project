<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\Payroll;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Statistik dashboard.
     * GET /api/dashboard/stats
     */
    public function stats(): JsonResponse
    {
        $today = Carbon::today();
        $currentPeriod = $today->format('Y-m');

        $totalEmployees = Employee::where('status', 'active')->count();
        $presentToday = Attendance::whereDate('date', $today)->whereIn('status', ['present', 'late'])->count();
        $pendingLeaves = Leave::where('status', 'pending')->count();
        $monthlyPayroll = Payroll::where('period', $currentPeriod)->where('status', 'paid')->sum('net_salary');

        // Chart 7 hari terakhir
        $attendanceChart = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i);
            $attendanceChart[] = [
                'date' => $date->format('Y-m-d'),
                'present' => Attendance::whereDate('date', $date)->whereIn('status', ['present', 'late'])->count(),
                'absent' => Attendance::whereDate('date', $date)->where('status', 'absent')->count(),
            ];
        }

        // Distribusi Departemen
        $departmentDistribution = Employee::where('status', 'active')
            ->join('departments', 'employees.department_id', '=', 'departments.id')
            ->selectRaw('departments.name as name, count(employees.id) as count')
            ->groupBy('departments.name')
            ->get();

        // Distribusi Cuti Bulan Ini
        $leaveDistribution = Leave::whereMonth('start_date', $today->month)
            ->whereYear('start_date', $today->year)
            ->selectRaw('type, count(*) as count')
            ->groupBy('type')
            ->get()
            ->map(function ($item) {
                $labels = [
                    'annual' => 'Tahunan',
                    'sick' => 'Sakit',
                    'personal' => 'Pribadi',
                    'unpaid' => 'Unpaid'
                ];
                return [
                    'name' => $labels[$item->type] ?? $item->type,
                    'count' => $item->count
                ];
            });

        // Trend Payroll 3 Bulan Terakhir
        $payrollTrend = [];
        for ($i = 2; $i >= 0; $i--) {
            $period = $today->copy()->subMonths($i)->format('Y-m');
            $payrollTrend[] = [
                'period' => $period,
                'total' => Payroll::where('period', $period)->where('status', 'paid')->sum('net_salary')
            ];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'total_employees' => $totalEmployees,
                'present_today' => $presentToday,
                'pending_leaves' => $pendingLeaves,
                'monthly_payroll' => $monthlyPayroll,
                'attendance_chart' => $attendanceChart,
                'department_distribution' => $departmentDistribution,
                'leave_distribution' => $leaveDistribution,
                'payroll_trend' => $payrollTrend,
            ]
        ]);
    }
}