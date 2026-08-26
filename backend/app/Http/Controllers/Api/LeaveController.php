<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLeaveRequest;
use App\Http\Resources\LeaveResource;
use App\Models\Leave;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LeaveController extends Controller
{
    /**
     * Daftar cuti (semua, untuk admin).
     * GET /api/leaves?status=&page=&per_page=
     */
    public function index(): AnonymousResourceCollection
    {
        $leaves = Leave::with(['employee.department', 'employee.position', 'approver'])
            ->when(request('status'), fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 10));

        return LeaveResource::collection($leaves);
    }

    /**
     * Daftar cuti user yang login.
     * GET /api/leaves/my
     */
    public function myLeaves(Request $request)
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        return response()->json([
            'success' => true,
            'data' => LeaveResource::collection(
                Leave::where('employee_id', $employee->id)->orderBy('created_at', 'desc')->get()
            )
        ]);
    }

    /**
     * Ajukan cuti baru.
     * POST /api/leaves
     */
    public function store(StoreLeaveRequest $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $data = $request->validated();
        $start = Carbon::parse($data['start_date']);
        $end = Carbon::parse($data['end_date']);
        $totalDays = $start->diffInDays($end) + 1;

        $leave = Leave::create([
            'employee_id' => $employee->id,
            'type' => $data['type'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'total_days' => $totalDays,
            'reason' => $data['reason'],
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pengajuan cuti berhasil dikirim',
            'data' => new LeaveResource($leave->load('employee'))
        ], 201);
    }

    /**
     * Approve cuti. PUT /api/leaves/{leave}/approve
     */
    public function approve(Leave $leave, Request $request): JsonResponse
    {
        if ($leave->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Pengajuan sudah diproses'], 400);
        }

        $approver = $request->user()->employee;
        $leave->update(['status' => 'approved', 'approved_by' => $approver?->id]);

        return response()->json([
            'success' => true,
            'message' => 'Cuti berhasil disetujui',
            'data' => new LeaveResource($leave->fresh()->load('employee', 'approver'))
        ]);
    }

    /**
     * Reject cuti. PUT /api/leaves/{leave}/reject
     */
    public function reject(Leave $leave, Request $request): JsonResponse
    {
        if ($leave->status !== 'pending') {
            return response()->json(['success' => false, 'message' => 'Pengajuan sudah diproses'], 400);
        }

        $leave->update(['status' => 'rejected']);

        return response()->json([
            'success' => true,
            'message' => 'Cuti ditolak',
            'data' => new LeaveResource($leave->fresh()->load('employee', 'approver'))
        ]);
    }
}