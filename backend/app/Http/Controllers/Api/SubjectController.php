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
