<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\GroupResource;
use App\Http\Resources\RoomResource;
use App\Http\Resources\SessionResource;
use App\Http\Resources\SubjectResource;
use App\Http\Resources\TeacherResource;
use App\Models\Group;
use App\Models\Room;
use App\Models\Session;
use App\Models\Subject;
use App\Models\Teacher;
use App\Services\ConflictDetector;
use Illuminate\Http\JsonResponse;

class TimetableController extends Controller
{
    /**
     * Everything the "Emploi du temps" page needs, in ONE request.
     *
     * Without this endpoint the page makes 6 calls (and Laravel boots 6 times):
     * teachers, rooms, groups, subjects, sessions, conflicts.
     */
    public function index(ConflictDetector $detector): JsonResponse
    {
        $teachers = Teacher::with('user')
            ->withCount('sessions')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        $rooms = Room::withCount('sessions')->orderBy('name')->get();
        $groups = Group::withCount('sessions')->orderBy('name')->get();
        $subjects = Subject::withCount('sessions')->orderBy('name')->get();

        $sessions = Session::with(['subject', 'teacher', 'room', 'group'])
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        return response()->json([
            'teachers' => TeacherResource::collection($teachers)->resolve(),
            'rooms' => RoomResource::collection($rooms)->resolve(),
            'groups' => GroupResource::collection($groups)->resolve(),
            'subjects' => SubjectResource::collection($subjects)->resolve(),
            'sessions' => SessionResource::collection($sessions)->resolve(),
            'conflicts' => $detector->findAllConflicts(),
        ]);
    }
}
