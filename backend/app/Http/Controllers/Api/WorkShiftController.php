<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WorkShift;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WorkShiftController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => WorkShift::orderBy('start_time')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'is_default' => 'boolean',
        ]);

        if (!empty($data['is_default'])) {
            WorkShift::where('is_default', true)->update(['is_default' => false]);
        }

        $shift = WorkShift::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Shift berhasil ditambahkan',
            'data' => $shift,
        ], 201);
    }

    public function update(Request $request, WorkShift $workShift): JsonResponse
    {
        $data = $request->validate([
            'name' => 'string|max:255',
            'start_time' => 'date_format:H:i',
            'end_time' => 'date_format:H:i',
            'is_default' => 'boolean',
        ]);

        if (!empty($data['is_default'])) {
            WorkShift::where('is_default', true)->where('id', '!=', $workShift->id)
                ->update(['is_default' => false]);
        }

        $workShift->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Shift berhasil diperbarui',
            'data' => $workShift,
        ]);
    }

    public function destroy(WorkShift $workShift): JsonResponse
    {
        $workShift->delete();

        return response()->json([
            'success' => true,
            'message' => 'Shift berhasil dihapus',
        ]);
    }
}
