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
        // When the form edits an existing session, it sends its id so the
        // session is not compared with itself.
        $ignoreSessionId = $request->integer('ignore_session_id') ?: null;

        $result = $this->detector->check($request->validated(), $ignoreSessionId);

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
