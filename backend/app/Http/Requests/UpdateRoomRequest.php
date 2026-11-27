<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateRoomRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('rooms', 'name')->ignore($this->route('room')?->id),
            ],
            'capacity' => ['required', 'integer', 'min:1'],
            'type' => ['required', 'in:classroom,lab,amphitheater'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'name.unique' => 'Ce nom de salle est déjà utilisé.',
            'capacity.min' => 'La capacité doit être au moins 1.',
            'type.in' => 'Le type de salle est invalide.',
        ]);
    }
}
