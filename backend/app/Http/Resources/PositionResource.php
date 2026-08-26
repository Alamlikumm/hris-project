<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PositionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'code' => $this->code,
            'salary_min' => $this->salary_min,
            'salary_max' => $this->salary_max,
            'employees_count' => $this->whenCounted('employees'),
            'created_at' => $this->created_at,
        ];
    }
}
