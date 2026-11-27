# Étape 3 — Couche API, authentification et comptes

Code complet des 34 fichiers, généré depuis le projet.

## `app/Http/Requests/ApiFormRequest.php`

```php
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
```

## `app/Http/Requests/ChangePasswordRequest.php`

```php
<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Support\Facades\Hash;

class ChangePasswordRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'current_password' => [
                'required',
                'string',
                // Checked manually so the error message is in French.
                function (string $attribute, mixed $value, Closure $fail) {
                    if (! Hash::check($value, $this->user()->password)) {
                        $fail('Le mot de passe actuel est incorrect.');
                    }
                },
            ],
            'new_password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'current_password.required' => 'Le mot de passe actuel est obligatoire.',
            'new_password.required' => 'Le nouveau mot de passe est obligatoire.',
            'new_password.min' => 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
            'new_password.confirmed' => 'La confirmation du nouveau mot de passe ne correspond pas.',
        ]);
    }
}
```

## `app/Http/Requests/LoginRequest.php`

```php
<?php

namespace App\Http\Requests;

class LoginRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'email.required' => "L'email est obligatoire.",
            'password.required' => 'Le mot de passe est obligatoire.',
        ]);
    }
}
```

## `app/Http/Requests/RoomAvailabilityRequest.php`

```php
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
```

## `app/Http/Requests/StoreGroupRequest.php`

```php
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
```

## `app/Http/Requests/StoreRoomRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class StoreRoomRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('rooms', 'name')],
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
```

## `app/Http/Requests/StoreSessionRequest.php`

```php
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
```

## `app/Http/Requests/StoreSubjectRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class StoreSubjectRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:30', Rule::unique('subjects', 'code')],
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
```

## `app/Http/Requests/StoreTeacherRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class StoreTeacherRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:8'],
        ];
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'email.unique' => 'Cet email est déjà utilisé.',
        ]);
    }
}
```

## `app/Http/Requests/UpdateGroupRequest.php`

```php
<?php

namespace App\Http\Requests;

class UpdateGroupRequest extends StoreGroupRequest
{
}
```

## `app/Http/Requests/UpdateRoomRequest.php`

```php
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
```

## `app/Http/Requests/UpdateSessionRequest.php`

```php
<?php

namespace App\Http\Requests;

class UpdateSessionRequest extends StoreSessionRequest
{
}
```

## `app/Http/Requests/UpdateSubjectRequest.php`

```php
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
```

## `app/Http/Requests/UpdateTeacherRequest.php`

```php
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
```

## `app/Http/Resources/GroupResource.php`

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GroupResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'student_count' => (int) $this->student_count,
            'sessions_count' => $this->whenCounted('sessions'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
```

## `app/Http/Resources/RoomResource.php`

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoomResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'capacity' => (int) $this->capacity,
            'type' => $this->type,
            'sessions_count' => $this->whenCounted('sessions'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
```

## `app/Http/Resources/SessionResource.php`

```php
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
```

## `app/Http/Resources/SubjectResource.php`

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'code' => $this->code,
            'color' => $this->color,
            'sessions_count' => $this->whenCounted('sessions'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
```

## `app/Http/Resources/TeacherResource.php`

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TeacherResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'phone' => $this->phone,
            // Only present when the controller loaded the user account.
            'is_active' => $this->whenLoaded('user', fn () => (bool) $this->user->is_active),
            'sessions_count' => $this->whenCounted('sessions'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
```

## `app/Http/Resources/UserResource.php`

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'is_active' => (bool) $this->is_active,
            // The teacher profile, when the account belongs to a teacher.
            'teacher' => $this->whenLoaded('teacher', fn () => new TeacherResource($this->teacher)),
        ];
    }
}
```

## `app/Http/Middleware/EnsureUserIsAdmin.php`

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks every non-admin user from the write endpoints.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->role !== 'admin') {
            return response()->json([
                'message' => "Accès refusé : cette action est réservée à l'administrateur.",
                'errors' => [],
            ], 403);
        }

        return $next($request);
    }
}
```

## `app/Http/Middleware/EnsureAccountIsActive.php`

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * A deactivated account loses access immediately, even with a valid token.
 */
class EnsureAccountIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() !== null && ! $request->user()->is_active) {
            return response()->json([
                'message' => 'Ce compte est désactivé.',
                'errors' => [],
            ], 403);
        }

        return $next($request);
    }
}
```

## `app/Http/Controllers/Api/AuthController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChangePasswordRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        $user = User::where('email', $credentials['email'])->first();

        // Same message for an unknown email and a wrong password:
        // we do not reveal which one is wrong.
        if ($user === null || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
                'errors' => [],
            ], 401);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Ce compte est désactivé.',
                'errors' => [],
            ], 403);
        }

        return response()->json([
            'token' => $user->createToken('auth-token')->plainTextToken,
            'user' => new UserResource($user->load('teacher')),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        // Only the token used for this request is deleted.
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('teacher'));
    }

    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->password = $request->validated()['new_password'];
        $user->save();

        return response()->json(['message' => 'Mot de passe modifié avec succès.']);
    }
}
```

## `app/Http/Controllers/Api/ConfigController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class ConfigController extends Controller
{
    /**
     * The school schedule values, so the frontend never hardcodes them.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'day_start' => config('school.day_start'),
            'day_end' => config('school.day_end'),
            'break_start' => config('school.break_start'),
            'break_end' => config('school.break_end'),
            'days' => config('school.days'),
            'min_duration' => config('school.min_duration'),
            'max_duration' => config('school.max_duration'),
        ]);
    }
}
```

## `app/Http/Controllers/Api/ConflictController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ConflictDetector;
use Illuminate\Http\JsonResponse;

class ConflictController extends Controller
{
    /**
     * Every pair of existing sessions that clashes.
     */
    public function index(ConflictDetector $detector): JsonResponse
    {
        $conflicts = $detector->findAllConflicts();

        return response()->json([
            'conflicts' => $conflicts,
            'count' => count($conflicts),
        ]);
    }
}
```

## `app/Http/Controllers/Api/DashboardController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\Room;
use App\Models\Session;
use App\Models\Subject;
use App\Models\Teacher;
use App\Services\ConflictDetector;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(ConflictDetector $detector): JsonResponse
    {
        return response()->json([
            'teachers' => Teacher::count(),
            'rooms' => Room::count(),
            'groups' => Group::count(),
            'subjects' => Subject::count(),
            'sessions' => Session::count(),
            'conflicts' => count($detector->findAllConflicts()),
        ]);
    }
}
```

## `app/Http/Controllers/Api/GroupController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreGroupRequest;
use App\Http\Requests\UpdateGroupRequest;
use App\Http\Resources\GroupResource;
use App\Models\Group;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class GroupController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $groups = Group::withCount('sessions')
            ->when($request->query('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->get();

        return GroupResource::collection($groups);
    }

    public function show(Group $group): GroupResource
    {
        return new GroupResource($group->loadCount('sessions'));
    }

    public function store(StoreGroupRequest $request): JsonResponse
    {
        $group = Group::create($request->validated());

        return (new GroupResource($group))->response()->setStatusCode(201);
    }

    public function update(UpdateGroupRequest $request, Group $group): GroupResource
    {
        $group->update($request->validated());

        return new GroupResource($group->loadCount('sessions'));
    }

    public function destroy(Group $group): JsonResponse
    {
        if ($group->sessions()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce groupe : il est utilisé par des séances.',
                'errors' => [],
            ], 422);
        }

        $group->delete();

        return response()->json(['message' => 'Groupe supprimé.']);
    }
}
```

## `app/Http/Controllers/Api/RoomController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoomAvailabilityRequest;
use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Http\Resources\RoomResource;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RoomController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $rooms = Room::withCount('sessions')
            ->when($request->query('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->get();

        return RoomResource::collection($rooms);
    }

    public function show(Room $room): RoomResource
    {
        return new RoomResource($room->loadCount('sessions'));
    }

    public function store(StoreRoomRequest $request): JsonResponse
    {
        $room = Room::create($request->validated());

        return (new RoomResource($room))->response()->setStatusCode(201);
    }

    public function update(UpdateRoomRequest $request, Room $room): RoomResource
    {
        $room->update($request->validated());

        return new RoomResource($room->loadCount('sessions'));
    }

    public function destroy(Room $room): JsonResponse
    {
        if ($room->sessions()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer cette salle : elle est utilisée par des séances.',
                'errors' => [],
            ], 422);
        }

        $room->delete();

        return response()->json(['message' => 'Salle supprimée.']);
    }

    /**
     * Rooms that have no session overlapping the given day/time.
     */
    public function available(RoomAvailabilityRequest $request): AnonymousResourceCollection
    {
        $data = $request->validated();

        $rooms = Room::query()
            ->whereDoesntHave('sessions', function ($query) use ($data) {
                // Same overlap rule as ConflictDetector:
                // existing.start < new.end AND existing.end > new.start.
                $query->where('day_of_week', $data['day_of_week'])
                    ->where('start_time', '<', $data['end_time'])
                    ->where('end_time', '>', $data['start_time']);
            })
            ->orderBy('name')
            ->get();

        return RoomResource::collection($rooms);
    }
}
```

## `app/Http/Controllers/Api/SessionController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSessionRequest;
use App\Http\Requests\UpdateSessionRequest;
use App\Http\Resources\SessionResource;
use App\Models\Session;
use App\Services\ConflictDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SessionController extends Controller
{
    public function __construct(private readonly ConflictDetector $detector)
    {
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $sessions = Session::with(['subject', 'teacher', 'room', 'group'])
            ->when($request->query('group_id'), fn ($query, $groupId) => $query->where('group_id', $groupId))
            ->when($request->query('teacher_id'), fn ($query, $teacherId) => $query->where('teacher_id', $teacherId))
            ->when($request->query('room_id'), fn ($query, $roomId) => $query->where('room_id', $roomId))
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        return SessionResource::collection($sessions);
    }

    public function show(Session $session): SessionResource
    {
        return new SessionResource($session->load(['subject', 'teacher', 'room', 'group']));
    }

    public function store(StoreSessionRequest $request): JsonResponse
    {
        $data = $request->validated();
        $result = $this->detector->check($data);

        if ($result['conflicts'] !== []) {
            return $this->conflictResponse($result['conflicts']);
        }

        $session = Session::create($data);

        return (new SessionResource($session->load(['subject', 'teacher', 'room', 'group'])))
            ->additional(['warnings' => $result['warnings']])
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateSessionRequest $request, Session $session): SessionResource|JsonResponse
    {
        $data = $request->validated();

        // The session being updated must not be compared with itself.
        $result = $this->detector->check($data, $session->id);

        if ($result['conflicts'] !== []) {
            return $this->conflictResponse($result['conflicts']);
        }

        $session->update($data);

        return (new SessionResource($session->load(['subject', 'teacher', 'room', 'group'])))
            ->additional(['warnings' => $result['warnings']]);
    }

    public function destroy(Session $session): JsonResponse
    {
        $session->delete();

        return response()->json(['message' => 'Séance supprimée.']);
    }

    /**
     * Checks a proposed session without saving it.
     */
    public function check(StoreSessionRequest $request): JsonResponse
    {
        $result = $this->detector->check($request->validated());

        if ($result['conflicts'] !== []) {
            return $this->conflictResponse($result['conflicts']);
        }

        return response()->json($result);
    }

    /**
     * Timetable of the logged-in teacher.
     */
    public function myTimetable(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $teacher = $request->user()->teacher;

        if ($teacher === null) {
            return response()->json([
                'message' => "Aucun profil professeur n'est associé à ce compte.",
                'errors' => [],
            ], 404);
        }

        $sessions = $teacher->sessions()
            ->with(['subject', 'teacher', 'room', 'group'])
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        return SessionResource::collection($sessions);
    }

    /**
     * 422 response used by store(), update() and check().
     */
    private function conflictResponse(array $conflicts): JsonResponse
    {
        return response()->json([
            'message' => $conflicts[0],
            'errors' => ['session' => $conflicts],
        ], 422);
    }
}
```

## `app/Http/Controllers/Api/SubjectController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubjectRequest;
use App\Http\Requests\UpdateSubjectRequest;
use App\Http\Resources\SubjectResource;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SubjectController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $subjects = Subject::withCount('sessions')
            ->when($request->query('search'), function ($query, $search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->get();

        return SubjectResource::collection($subjects);
    }

    public function show(Subject $subject): SubjectResource
    {
        return new SubjectResource($subject->loadCount('sessions'));
    }

    public function store(StoreSubjectRequest $request): JsonResponse
    {
        $subject = Subject::create($request->validated());

        return (new SubjectResource($subject))->response()->setStatusCode(201);
    }

    public function update(UpdateSubjectRequest $request, Subject $subject): SubjectResource
    {
        $subject->update($request->validated());

        return new SubjectResource($subject->loadCount('sessions'));
    }

    public function destroy(Subject $subject): JsonResponse
    {
        if ($subject->sessions()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer cette matière : elle est utilisée par des séances.',
                'errors' => [],
            ], 422);
        }

        $subject->delete();

        return response()->json(['message' => 'Matière supprimée.']);
    }
}
```

## `app/Http/Controllers/Api/TeacherController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTeacherRequest;
use App\Http\Requests\UpdateTeacherRequest;
use App\Http\Resources\TeacherResource;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class TeacherController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $teachers = Teacher::with('user')
            ->withCount('sessions')
            ->when($request->query('search'), function ($query, $search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        return TeacherResource::collection($teachers);
    }

    public function show(Teacher $teacher): TeacherResource
    {
        return new TeacherResource($teacher->load('user')->loadCount('sessions'));
    }

    /**
     * Creates the teacher AND their login account in a single transaction.
     */
    public function store(StoreTeacherRequest $request): JsonResponse
    {
        $data = $request->validated();

        $teacher = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => trim($data['first_name'].' '.$data['last_name']),
                'email' => $data['email'],
                'password' => $data['password'], // hashed by the User model cast
                'role' => 'teacher',
                'is_active' => true,
            ]);

            return Teacher::create([
                'user_id' => $user->id,
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
            ]);
        });

        return (new TeacherResource($teacher->load('user')))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Updates the teacher and keeps the linked user account in sync.
     */
    public function update(UpdateTeacherRequest $request, Teacher $teacher): TeacherResource
    {
        $data = $request->validated();

        DB::transaction(function () use ($teacher, $data) {
            $teacher->update([
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
            ]);

            $user = $teacher->user;
            $user->name = trim($data['first_name'].' '.$data['last_name']);
            $user->email = $data['email'];

            // Empty password = keep the old one.
            if (! empty($data['password'])) {
                $user->password = $data['password'];
            }

            $user->save();
        });

        return new TeacherResource($teacher->load('user')->loadCount('sessions'));
    }

    public function destroy(Teacher $teacher): JsonResponse
    {
        if ($teacher->sessions()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer ce professeur : il a encore des séances planifiées.',
                'errors' => [],
            ], 422);
        }

        // Deleting the user also deletes the teacher row (foreign key cascade).
        DB::transaction(fn () => $teacher->user->delete());

        return response()->json(['message' => 'Professeur supprimé.']);
    }

    /**
     * Activates or deactivates the teacher's login account.
     */
    public function toggleAccount(Teacher $teacher): TeacherResource
    {
        $user = $teacher->user;
        $user->is_active = ! $user->is_active;
        $user->save();

        return new TeacherResource($teacher->load('user')->loadCount('sessions'));
    }
}
```

## `routes/api.php`

```php
<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ConfigController;
use App\Http\Controllers\Api\ConflictController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GroupController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\SessionController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\TeacherController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Authenticated (admin + teacher)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    Route::get('/config', [ConfigController::class, 'index']);
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/conflicts', [ConflictController::class, 'index']);
    Route::get('/my-timetable', [SessionController::class, 'myTimetable']);
    Route::get('/rooms/available', [RoomController::class, 'available']);
    Route::post('/sessions/check', [SessionController::class, 'check']);

    // Read-only lists for every logged-in user.
    Route::get('/teachers', [TeacherController::class, 'index']);
    Route::get('/teachers/{teacher}', [TeacherController::class, 'show']);
    Route::get('/rooms', [RoomController::class, 'index']);
    Route::get('/rooms/{room}', [RoomController::class, 'show']);
    Route::get('/groups', [GroupController::class, 'index']);
    Route::get('/groups/{group}', [GroupController::class, 'show']);
    Route::get('/subjects', [SubjectController::class, 'index']);
    Route::get('/subjects/{subject}', [SubjectController::class, 'show']);
    Route::get('/sessions', [SessionController::class, 'index']);
    Route::get('/sessions/{session}', [SessionController::class, 'show']);

    /*
    |----------------------------------------------------------------------
    | Writes: admin only
    |----------------------------------------------------------------------
    */
    Route::middleware('admin')->group(function () {
        Route::post('/teachers', [TeacherController::class, 'store']);
        Route::put('/teachers/{teacher}', [TeacherController::class, 'update']);
        Route::delete('/teachers/{teacher}', [TeacherController::class, 'destroy']);
        Route::patch('/teachers/{teacher}/toggle-account', [TeacherController::class, 'toggleAccount']);

        Route::post('/rooms', [RoomController::class, 'store']);
        Route::put('/rooms/{room}', [RoomController::class, 'update']);
        Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);

        Route::post('/groups', [GroupController::class, 'store']);
        Route::put('/groups/{group}', [GroupController::class, 'update']);
        Route::delete('/groups/{group}', [GroupController::class, 'destroy']);

        Route::post('/subjects', [SubjectController::class, 'store']);
        Route::put('/subjects/{subject}', [SubjectController::class, 'update']);
        Route::delete('/subjects/{subject}', [SubjectController::class, 'destroy']);

        Route::post('/sessions', [SessionController::class, 'store']);
        Route::put('/sessions/{session}', [SessionController::class, 'update']);
        Route::delete('/sessions/{session}', [SessionController::class, 'destroy']);
    });
});
```

## `bootstrap/app.php`

```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // The API always speaks JSON, even for errors (401, 404, 500...).
        $middleware->api(prepend: [
            \App\Http\Middleware\ForceJsonResponse::class,
        ]);

        // "admin" route middleware: write endpoints are for the admin only.
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
            'active' => \App\Http\Middleware\EnsureAccountIsActive::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Unmatched /api/* routes (404) and unexpected errors are JSON too, never HTML.
        $exceptions->shouldRenderJsonWhen(
            fn ($request) => $request->is('api/*') || $request->expectsJson()
        );
    })->create();
```

## `database/seeders/DatabaseSeeder.php`

```php
<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // The only admin account of the application.
        // firstOrCreate keeps the seeder safe to run several times.
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Administrateur',
                'password' => 'password', // hashed by the User model cast
                'role' => 'admin',
                'is_active' => true,
            ]
        );
    }
}
```
