<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AttendanceResource;
use App\Models\Attendance;
use App\Models\WorkShift;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    /**
     * Office coordinates (configurable via .env)
     */
    private function getOfficeCoords(): array
    {
        return [
            'lat' => (float) env('OFFICE_LAT', -6.200000),
            'lng' => (float) env('OFFICE_LNG', 106.816666),
            'radius' => (int) env('OFFICE_RADIUS_METERS', 200),
        ];
    }

    /**
     * Calculate distance between two coordinates (Haversine formula).
     */
    private function haversineDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371000; // meters
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
        return $earthRadius * $c;
    }

    /**
     * Validate geolocation against office coordinates.
     */
    private function validateLocation(?float $lat, ?float $lng): array
    {
        if ($lat === null || $lng === null) {
            return ['valid' => true, 'distance' => 0]; // GPS not required if not sent
        }

        $office = $this->getOfficeCoords();
        $distance = $this->haversineDistance($lat, $lng, $office['lat'], $office['lng']);

        return [
            'valid' => $distance <= $office['radius'],
            'distance' => round($distance),
        ];
    }

    /**
     * Clock In: absen masuk.
     */
    public function clockIn(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $request->validate([
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'photo' => 'nullable|string', // base64 image
        ]);

        $today = Carbon::today();
        $existing = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $today)->first();

        if ($existing) {
            return response()->json(['success' => false, 'message' => 'Anda sudah melakukan clock in hari ini'], 400);
        }

        // Validate geolocation
        $lat = $request->latitude;
        $lng = $request->longitude;
        $locationCheck = $this->validateLocation($lat, $lng);

        if ($lat !== null && !$locationCheck['valid']) {
            return response()->json([
                'success' => false,
                'message' => "Anda berada {$locationCheck['distance']}m dari kantor. Maksimal {$this->getOfficeCoords()['radius']}m.",
            ], 400);
        }

        // Save selfie photo
        $photoPath = null;
        if ($request->photo) {
            $photoPath = $this->saveBase64Photo($request->photo, 'clock_in');
        }

        $now = Carbon::now();

        // Determine shift and late status
        $shift = $employee->workShift ?? WorkShift::where('is_default', true)->first();
        $shiftStart = $shift?->start_time ?? '08:00';
        $status = $now->format('H:i') > $shiftStart ? 'late' : 'present';

        $attendance = Attendance::create([
            'employee_id' => $employee->id,
            'work_shift_id' => $shift?->id,
            'date' => $today,
            'clock_in' => $now->format('H:i:s'),
            'status' => $status,
            'clock_in_lat' => $lat,
            'clock_in_lng' => $lng,
            'clock_in_photo' => $photoPath,
        ]);

        return response()->json([
            'success' => true,
            'message' => $status === 'late' ? 'Clock in berhasil (terlambat)' : 'Clock in berhasil',
            'data' => new AttendanceResource($attendance),
        ]);
    }

    /**
     * Clock Out: absen pulang.
     */
    public function clockOut(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $request->validate([
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'photo' => 'nullable|string',
        ]);

        $today = Carbon::today();
        $attendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $today)->first();

        if (!$attendance) {
            return response()->json(['success' => false, 'message' => 'Anda belum clock in hari ini'], 400);
        }
        if ($attendance->clock_out) {
            return response()->json(['success' => false, 'message' => 'Anda sudah clock out hari ini'], 400);
        }

        // Validate geolocation
        $lat = $request->latitude;
        $lng = $request->longitude;
        $locationCheck = $this->validateLocation($lat, $lng);

        if ($lat !== null && !$locationCheck['valid']) {
            return response()->json([
                'success' => false,
                'message' => "Anda berada {$locationCheck['distance']}m dari kantor. Maksimal {$this->getOfficeCoords()['radius']}m.",
            ], 400);
        }

        $photoPath = null;
        if ($request->photo) {
            $photoPath = $this->saveBase64Photo($request->photo, 'clock_out');
        }

        $attendance->update([
            'clock_out' => Carbon::now()->format('H:i:s'),
            'clock_out_lat' => $lat,
            'clock_out_lng' => $lng,
            'clock_out_photo' => $photoPath,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Clock out berhasil',
            'data' => new AttendanceResource($attendance->fresh()),
        ]);
    }

    /**
     * Riwayat absensi user yang login.
     */
    public function myAttendance(Request $request)
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $attendances = Attendance::where('employee_id', $employee->id)
            ->with('workShift')
            ->whereMonth('date', request('month', Carbon::now()->month))
            ->whereYear('date', request('year', Carbon::now()->year))
            ->orderBy('date', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => AttendanceResource::collection($attendances),
        ]);
    }

    /**
     * Laporan absensi (admin).
     */
    public function report(Request $request)
    {
        $request->validate(['date' => 'nullable|date', 'department_id' => 'nullable|exists:departments,id']);
        $date = $request->date ?? Carbon::today()->format('Y-m-d');

        $query = Attendance::with('employee.department', 'employee.position', 'workShift')
            ->whereDate('date', $date);

        if ($request->department_id) {
            $query->whereHas('employee', fn($q) => $q->where('department_id', $request->department_id));
        }

        return response()->json([
            'success' => true,
            'data' => AttendanceResource::collection($query->orderBy('employee_id')->get()),
        ]);
    }

    /**
     * Save base64 encoded photo to storage.
     */
    private function saveBase64Photo(string $base64, string $prefix): ?string
    {
        try {
            $image = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $base64));
            $filename = $prefix . '_' . uniqid() . '_' . date('Ymd_His') . '.jpg';
            $path = 'attendance_photos/' . $filename;
            \Illuminate\Support\Facades\Storage::disk('public')->put($path, $image);
            return $path;
        } catch (\Exception $e) {
            return null;
        }
    }
}