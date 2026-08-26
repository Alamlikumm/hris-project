<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Leave extends Model
{
    protected $fillable = [
        'employee_id', 'type', 'start_date', 'end_date',
        'total_days', 'reason', 'status', 'approved_by'
    ];

    protected function casts(): array { return ['start_date' => 'date', 'end_date' => 'date']; }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }
    public function approver(): BelongsTo { return $this->belongsTo(Employee::class, 'approved_by'); }
}