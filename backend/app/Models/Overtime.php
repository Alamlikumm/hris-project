<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Overtime extends Model
{
    protected $fillable = [
        'employee_id', 'date', 'start_time', 'end_time',
        'duration_hours', 'reason', 'status', 'approved_by', 'overtime_amount',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'duration_hours' => 'decimal:1',
            'overtime_amount' => 'decimal:2',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'approved_by');
    }
}
