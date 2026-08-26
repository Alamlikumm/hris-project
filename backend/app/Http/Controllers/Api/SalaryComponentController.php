<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SalaryComponent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SalaryComponentController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => SalaryComponent::orderBy('type')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:allowance,deduction',
            'amount' => 'required|numeric|min:0',
            'is_percentage' => 'boolean',
            'is_taxable' => 'boolean',
        ]);

        $component = SalaryComponent::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Komponen gaji berhasil ditambahkan',
            'data' => $component,
        ], 201);
    }

    public function update(Request $request, SalaryComponent $salaryComponent): JsonResponse
    {
        $data = $request->validate([
            'name' => 'string|max:255',
            'type' => 'in:allowance,deduction',
            'amount' => 'numeric|min:0',
            'is_percentage' => 'boolean',
            'is_taxable' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $salaryComponent->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Komponen gaji berhasil diperbarui',
            'data' => $salaryComponent,
        ]);
    }

    public function destroy(SalaryComponent $salaryComponent): JsonResponse
    {
        $salaryComponent->delete();

        return response()->json([
            'success' => true,
            'message' => 'Komponen gaji berhasil dihapus',
        ]);
    }
}
