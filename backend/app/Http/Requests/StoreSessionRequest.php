<?php

namespace App\Http\Requests;

/**
 * Used both by "POST /sessions/check" and "POST /sessions":
 * only the shape of the data is validated here. The schedule rules
 * (hours, lunch break, overlaps...) belong to ConflictDetector.
 */
class StoreSessionRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'teacher_id' => ['required', 'integer', 'exists:teachers,id'],
            'room_id' => ['required', 'integer', 'exists:rooms,id'],
            'group_id' => ['required', 'integer', 'exists:groups,id'],
            'day_of_week' => ['required', 'integer'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
            'type' => ['required', 'in:lecture,tutorial,practical'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'start_time.date_format' => "L'heure de début doit être au format HH:MM (ex : 08:00).",
            'end_time.date_format' => "L'heure de fin doit être au format HH:MM (ex : 10:00).",
            'type.in' => 'Le type de séance doit être Cours, TD ou TP.',
        ]);
    }
}
