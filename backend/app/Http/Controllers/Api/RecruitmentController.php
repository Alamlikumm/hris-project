<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Applicant;
use App\Models\JobVacancy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RecruitmentController extends Controller
{
    // ===== Job Vacancies =====

    public function vacancies(Request $request): JsonResponse
    {
        $vacancies = JobVacancy::with(['department', 'position'])
            ->withCount('applicants')
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json(['success' => true, 'data' => $vacancies->items(), 'meta' => [
            'current_page' => $vacancies->currentPage(),
            'last_page' => $vacancies->lastPage(),
            'per_page' => $vacancies->perPage(),
            'total' => $vacancies->total(),
        ]]);
    }

    public function storeVacancy(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'department_id' => 'nullable|exists:departments,id',
            'position_id' => 'nullable|exists:positions,id',
            'description' => 'required|string',
            'requirements' => 'nullable|string',
            'employment_type' => 'required|in:full_time,part_time,contract,intern',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
        ]);

        $data['status'] = 'open';
        $data['posted_at'] = now()->toDateString();
        $vacancy = JobVacancy::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil dibuat',
            'data' => $vacancy->load(['department', 'position']),
        ], 201);
    }

    public function updateVacancy(Request $request, JobVacancy $vacancy): JsonResponse
    {
        $data = $request->validate([
            'title' => 'string|max:255',
            'department_id' => 'nullable|exists:departments,id',
            'position_id' => 'nullable|exists:positions,id',
            'description' => 'string',
            'requirements' => 'nullable|string',
            'employment_type' => 'in:full_time,part_time,contract,intern',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'status' => 'in:open,closed,on_hold',
        ]);

        if (isset($data['status']) && $data['status'] === 'closed') {
            $data['closed_at'] = now()->toDateString();
        }

        $vacancy->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Lowongan berhasil diperbarui',
            'data' => $vacancy->fresh()->load(['department', 'position']),
        ]);
    }

    public function destroyVacancy(JobVacancy $vacancy): JsonResponse
    {
        $vacancy->delete();
        return response()->json(['success' => true, 'message' => 'Lowongan berhasil dihapus']);
    }

    // ===== Applicants =====

    public function applicants(Request $request): JsonResponse
    {
        $applicants = Applicant::with('jobVacancy.department')
            ->when($request->vacancy_id, fn($q, $v) => $q->where('job_vacancy_id', $v))
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json(['success' => true, 'data' => $applicants->items(), 'meta' => [
            'current_page' => $applicants->currentPage(),
            'last_page' => $applicants->lastPage(),
            'per_page' => $applicants->perPage(),
            'total' => $applicants->total(),
        ]]);
    }

    public function storeApplicant(Request $request): JsonResponse
    {
        $data = $request->validate([
            'job_vacancy_id' => 'required|exists:job_vacancies,id',
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'cover_letter' => 'nullable|string',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
        ]);

        if ($request->hasFile('resume')) {
            $data['resume_path'] = $request->file('resume')->store('resumes', 'public');
        }
        unset($data['resume']);
        $data['applied_at'] = now();

        $applicant = Applicant::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Pelamar berhasil ditambahkan',
            'data' => $applicant->load('jobVacancy'),
        ], 201);
    }

    public function updateApplicantStatus(Request $request, Applicant $applicant): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:applied,screening,interview,offering,hired,rejected',
            'notes' => 'nullable|string',
            'interview_date' => 'nullable|date',
        ]);

        $applicant->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Status pelamar berhasil diperbarui',
            'data' => $applicant->fresh()->load('jobVacancy'),
        ]);
    }

    public function destroyApplicant(Applicant $applicant): JsonResponse
    {
        $applicant->delete();
        return response()->json(['success' => true, 'message' => 'Data pelamar berhasil dihapus']);
    }
}
