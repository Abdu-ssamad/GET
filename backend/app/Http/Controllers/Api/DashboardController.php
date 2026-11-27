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
