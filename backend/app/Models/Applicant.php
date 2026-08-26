<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Applicant extends Model
{
    protected $fillable = [
        'job_vacancy_id', 'name', 'email', 'phone', 'resume_path',
        'cover_letter', 'status', 'notes', 'interview_date', 'applied_at',
    ];

    protected function casts(): array
    {
        return [
            'interview_date' => 'datetime',
            'applied_at' => 'datetime',
        ];
    }

    public function jobVacancy(): BelongsTo
    {
        return $this->belongsTo(JobVacancy::class);
    }
}
