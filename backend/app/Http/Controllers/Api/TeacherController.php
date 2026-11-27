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
