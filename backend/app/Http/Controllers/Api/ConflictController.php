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
