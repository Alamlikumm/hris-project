<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Offboarding;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OffboardingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $offboardings = Offboarding::with('employee.department', 'employee.position')
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json(['success' => true, 'data' => $offboardings->items(), 'meta' => [
            'current_page' => $offboardings->currentPage(),
            'last_page' => $offboardings->lastPage(),
            'per_page' => $offboardings->perPage(),
            'total' => $offboardings->total(),
        ]]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'resignation_date' => 'required|date',
            'last_working_date' => 'required|date|after_or_equal:resignation_date',
            'reason' => 'nullable|string',
        ]);

        $existing = Offboarding::where('employee_id', $data['employee_id'])
            ->where('status', 'in_progress')->first();
        if ($existing) {
            return response()->json(['success' => false, 'message' => 'Karyawan sudah memiliki proses offboarding aktif'], 400);
        }

        $data['checklist'] = [
            'laptop' => false,
            'id_card' => false,
            'access_card' => false,
            'email_deactivated' => false,
            'final_settlement' => false,
        ];
        $data['status'] = 'in_progress';

        $offboarding = Offboarding::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Proses offboarding berhasil dimulai',
            'data' => $offboarding->load('employee.department'),
        ], 201);
    }

    public function updateChecklist(Request $request, Offboarding $offboarding): JsonResponse
    {
        $data = $request->validate([
            'checklist' => 'required|array',
            'exit_interview_notes' => 'nullable|string',
        ]);

        $offboarding->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Checklist berhasil diperbarui',
            'data' => $offboarding->fresh()->load('employee'),
        ]);
    }

    public function complete(Offboarding $offboarding): JsonResponse
    {
        if ($offboarding->status === 'completed') {
            return response()->json(['success' => false, 'message' => 'Offboarding sudah selesai'], 400);
        }

        $offboarding->update(['status' => 'completed']);

        // Update employee status to resigned
        Employee::where('id', $offboarding->employee_id)->update(['status' => 'resigned']);

        return response()->json([
            'success' => true,
            'message' => 'Offboarding selesai. Status karyawan diubah menjadi resigned.',
            'data' => $offboarding->fresh()->load('employee'),
        ]);
    }
}
