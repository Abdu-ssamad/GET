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
