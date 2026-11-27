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
