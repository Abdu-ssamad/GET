<?php

namespace App\Http\Requests;

class StoreGroupRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'student_count' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'student_count.min' => "Le nombre d'étudiants ne peut pas être négatif.",
        ]);
    }
}
