<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Overtime;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OvertimeController extends Controller
{
    /**
     * Daftar semua lembur (admin/HR).
     */
    public function index(Request $request): JsonResponse
    {
        $overtimes = Overtime::with(['employee.department', 'employee.position', 'approver'])
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->when($request->month, fn($q, $v) => $q->whereMonth('date', $v))
            ->when($request->year, fn($q, $v) => $q->whereYear('date', $v))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json(['success' => true, 'data' => $overtimes->items(), 'meta' => [
            'current_page' => $overtimes->currentPage(),
            'last_page' => $overtimes->lastPage(),
            'per_page' => $overtimes->perPage(),
            'total' => $overtimes->total(),
        ]]);
    }

    /**
     * Daftar lembur milik user yang login.
     */
    public function myOvertimes(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $overtimes = Overtime::where('employee_id', $employee->id)
            ->orderBy('created_at', 'desc')->get();

        return response()->json(['success' => true, 'data' => $overtimes]);
    }

    /**
     * Ajukan lembur baru.
     */
    public function store(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $data = $request->validate([
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'reason' => 'required|string|max:500',
        ]);

        $start = Carbon::parse($data['date'] . ' ' . $data['start_time']);
        $end = Carbon::parse($data['date'] . ' ' . $data['end_time']);
        $durationHours = round($end->diffInMinutes($start) / 60, 1);

        $overtime = Overtime::create([
            'employee_id' => $employee->id,
            'date' => $data['date'],
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'duration_hours' => $durationHours,
            'reason' => $data['reason'],
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pengajuan lembur berhasil dikirim',
            'data' => $overtime->load('employee'),
        ], 201);
    }

    /**
     * Approve lembur.
     */
    public function approve(Overtime $overtime, Request $request): JsonResponse
    {
        if ($overtime->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Pengajuan sudah diproses'], 400);
        }

        $approver = $request->user()->employee;

        // Calculate overtime amount
        $basicSalary = $overtime->employee->position?->salary_min ?? 0;
        $hourlyRate = $basicSalary / 173;
        $hours = $overtime->duration_hours;
        $firstHour = min($hours, 1);
        $remainingHours = max($hours - 1, 0);
        $amount = ($firstHour * 1.5 * $hourlyRate) + ($remainingHours * 2 * $hourlyRate);

        $overtime->update([
            'status' => 'approved',
            'approved_by' => $approver?->id,
            'overtime_amount' => round($amount),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Lembur berhasil disetujui',
            'data' => $overtime->fresh()->load('employee', 'approver'),
        ]);
    }

    /**
     * Reject lembur.
     */
    public function reject(Overtime $overtime): JsonResponse
    {
        if ($overtime->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Pengajuan sudah diproses'], 400);
        }

        $overtime->update(['status' => 'rejected']);

        return response()->json([
            'success' => true,
            'message' => 'Lembur ditolak',
            'data' => $overtime->fresh()->load('employee'),
        ]);
    }
}
