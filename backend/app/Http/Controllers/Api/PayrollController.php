<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PayrollResource;
use App\Models\Employee;
use App\Models\Payroll;
use App\Services\PayrollCalculationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use App\Jobs\GeneratePayrollJob;

class PayrollController extends Controller
{
    public function __construct(
        private PayrollCalculationService $calculator
    ) {}

    /**
     * Daftar payroll dengan filter.
     */
    public function index(): AnonymousResourceCollection
    {
        $payrolls = Payroll::with('employee.department', 'employee.position')
            ->when(request('period'), fn($q, $v) => $q->where('period', $v))
            ->when(request('status'), fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 10));

        return PayrollResource::collection($payrolls);
    }

    /**
     * Detail payroll (slip gaji).
     */
    public function show(Payroll $payroll): JsonResponse
    {
        $payroll->load('employee.department', 'employee.position');

        return response()->json([
            'success' => true,
            'data' => new PayrollResource($payroll),
        ]);
    }

    /**
     * Generate payroll untuk periode tertentu.
     */
    public function generate(Request $request): JsonResponse
    {
        $validated = $request->validate(['period' => 'required|string']);
        $period = $validated['period'];

        if (Payroll::where('period', $period)->exists()) {
            return response()->json([
                'success' => false,
                'message' => "Payroll periode {$period} sudah ada"
            ], 400);
        }

        // Dispatch background job
        GeneratePayrollJob::dispatch($period);

        return response()->json([
            'success' => true,
            'message' => "Proses generate payroll periode {$period} sedang berjalan di latar belakang.",
        ]);
    }

    /**
     * Tandai payroll sebagai dibayar.
     */
    public function pay(Payroll $payroll): JsonResponse
    {
        if ($payroll->status !== 'draft') {
            return response()->json(['success' => false, 'message' => 'Payroll sudah diproses'], 400);
        }

        $payroll->update(['status' => 'paid', 'payment_date' => Carbon::today()]);

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran berhasil',
            'data' => new PayrollResource($payroll->fresh()->load('employee'))
        ]);
    }

    /**
     * Pay all drafts for a period.
     */
    public function payAll(Request $request): JsonResponse
    {
        $validated = $request->validate(['period' => 'required|string']);
        $count = Payroll::where('period', $validated['period'])
            ->where('status', 'draft')
            ->update(['status' => 'paid', 'payment_date' => Carbon::today()]);

        return response()->json([
            'success' => true,
            'message' => "{$count} payroll berhasil dibayarkan",
        ]);
    }

    /**
     * Hapus draft payroll.
     */
    public function destroy(Payroll $payroll): JsonResponse
    {
        if ($payroll->status === 'paid') {
            return response()->json(['success' => false, 'message' => 'Payroll yang sudah dibayar tidak bisa dihapus'], 400);
        }

        $payroll->delete();

        return response()->json(['success' => true, 'message' => 'Payroll berhasil dihapus']);
    }

    /**
     * Download payslip PDF.
     */
    public function downloadPdf(Payroll $payroll)
    {
        $payroll->load('employee.department', 'employee.position');
        
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.payslip', [
            'payroll' => $payroll,
        ]);
        
        return $pdf->download('payslip-' . $payroll->period . '-' . str_replace(' ', '-', $payroll->employee->first_name) . '.pdf');
    }

    /**
     * Get user's own payrolls
     */
    public function myPayrolls(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;
        if (!$employee) {
            return response()->json(['success' => false, 'message' => 'Anda tidak terdaftar sebagai karyawan'], 400);
        }

        $payrolls = Payroll::where('employee_id', $employee->id)
            ->where('status', 'paid') // Only show paid payrolls to employees
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 5);

        return response()->json([
            'success' => true,
            'data' => PayrollResource::collection($payrolls)->response()->getData(true)['data'],
        ]);
    }

    /**
     * Download own payslip PDF
     */
    public function myDownloadPdf(Request $request, Payroll $payroll)
    {
        $employee = $request->user()->employee;
        if (!$employee || $payroll->employee_id !== $employee->id || $payroll->status !== 'paid') {
            abort(403, 'Unauthorized access to payslip');
        }

        $payroll->load('employee.department', 'employee.position');
        
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.payslip', [
            'payroll' => $payroll,
        ]);
        
        return $pdf->download('payslip-' . $payroll->period . '-' . str_replace(' ', '-', $payroll->employee->first_name) . '.pdf');
    }
}