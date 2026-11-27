<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateSubjectRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('subjects', 'code')->ignore($this->route('subject')?->id),
            ],
            'color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'code.unique' => 'Ce code matière est déjà utilisé.',
            'color.regex' => 'La couleur doit être au format hexadécimal (ex : #2563eb).',
        ]);
    }
}
