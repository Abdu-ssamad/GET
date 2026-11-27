<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateTeacherRequest extends ApiFormRequest
{
    public function rules(): array
    {
        // Current teacher (route model binding) so its own email is not seen as a duplicate.
        $teacher = $this->route('teacher');

        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($teacher?->user_id),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
            // Optional: empty means "keep the current password".
            'password' => ['nullable', 'string', 'min:8'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'email.unique' => 'Cet email est déjà utilisé.',
        ]);
    }
}
