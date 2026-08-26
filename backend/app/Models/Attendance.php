<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'employee_id', 'work_shift_id', 'date',
        'clock_in', 'clock_out', 'status', 'notes',
        'clock_in_lat', 'clock_in_lng', 'clock_in_photo', 'clock_in_address',
        'clock_out_lat', 'clock_out_lng', 'clock_out_photo', 'clock_out_address',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date:Y-m-d',
            'clock_in' => 'datetime:H:i:s',
            'clock_out' => 'datetime:H:i:s',
            'clock_in_lat' => 'decimal:7',
            'clock_in_lng' => 'decimal:7',
            'clock_out_lat' => 'decimal:7',
            'clock_out_lng' => 'decimal:7',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function workShift(): BelongsTo
    {
        return $this->belongsTo(WorkShift::class);
    }
}