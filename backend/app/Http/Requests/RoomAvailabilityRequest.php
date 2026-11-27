<?php

namespace App\Http\Requests;

class RoomAvailabilityRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'day_of_week' => ['required', 'integer'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'start_time.date_format' => "L'heure de début doit être au format HH:MM (ex : 08:00).",
            'end_time.date_format' => "L'heure de fin doit être au format HH:MM (ex : 10:00).",
        ]);
    }
}
