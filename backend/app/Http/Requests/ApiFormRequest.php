<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Base class for every API form request.
 *
 * All the French validation messages and field names live here, so each
 * request only has to describe its own rules.
 */
class ApiFormRequest extends FormRequest
{
    /**
     * Permissions are handled by the route middleware (auth:sanctum + admin).
     */
    public function authorize(): bool
    {
        return true;
    }

    public function messages(): array
    {
        return [
            'required' => 'Le champ :attribute est obligatoire.',
            'string' => 'Le champ :attribute doit être un texte.',
            'integer' => 'Le champ :attribute doit être un nombre entier.',
            'numeric' => 'Le champ :attribute doit être un nombre.',
            'boolean' => 'Le champ :attribute doit être vrai ou faux.',
            'email' => 'Le champ :attribute doit être une adresse email valide.',
            'unique' => 'Cette valeur est déjà utilisée pour :attribute.',
            'exists' => 'La valeur choisie pour :attribute est invalide.',
            'in' => 'La valeur du champ :attribute est invalide.',
            'date_format' => 'Le champ :attribute doit être au format :format.',
            'confirmed' => 'La confirmation du champ :attribute ne correspond pas.',
            'regex' => 'Le format du champ :attribute est invalide.',
            'min' => [
                'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
                'numeric' => 'Le champ :attribute doit être supérieur ou égal à :min.',
            ],
            'max' => [
                'string' => 'Le champ :attribute ne peut pas dépasser :max caractères.',
                'numeric' => 'Le champ :attribute ne peut pas dépasser :max.',
            ],
        ];
    }

    /**
     * Human names used inside the messages above.
     */
    public function attributes(): array
    {
        return [
            'name' => 'nom',
            'first_name' => 'prénom',
            'last_name' => 'nom',
            'email' => 'email',
            'phone' => 'téléphone',
            'password' => 'mot de passe',
            'current_password' => 'mot de passe actuel',
            'new_password' => 'nouveau mot de passe',
            'capacity' => 'capacité',
            'type' => 'type',
            'student_count' => "nombre d'étudiants",
            'code' => 'code',
            'color' => 'couleur',
            'day_of_week' => 'jour',
            'start_time' => 'heure de début',
            'end_time' => 'heure de fin',
            'notes' => 'notes',
            'subject_id' => 'matière',
            'teacher_id' => 'professeur',
            'room_id' => 'salle',
            'group_id' => 'groupe',
        ];
    }
}
