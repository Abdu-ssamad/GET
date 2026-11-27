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
