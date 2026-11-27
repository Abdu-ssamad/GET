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
