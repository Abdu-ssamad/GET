<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SessionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'subject_id' => $this->subject_id,
            'teacher_id' => $this->teacher_id,
            'room_id' => $this->room_id,
            'group_id' => $this->group_id,
            'day_of_week' => (int) $this->day_of_week,
            // "08:00:00" from MySQL -> "08:00" for the frontend.
            'start_time' => substr((string) $this->start_time, 0, 5),
            'end_time' => substr((string) $this->end_time, 0, 5),
            'type' => $this->type,
            'notes' => $this->notes,
            'subject' => $this->whenLoaded('subject', fn () => new SubjectResource($this->subject)),
            'teacher' => $this->whenLoaded('teacher', fn () => new TeacherResource($this->teacher)),
            'room' => $this->whenLoaded('room', fn () => new RoomResource($this->room)),
            'group' => $this->whenLoaded('group', fn () => new GroupResource($this->group)),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
