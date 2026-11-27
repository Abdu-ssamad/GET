<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks every non-admin user from the write endpoints.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->role !== 'admin') {
            return response()->json([
                'message' => "Accès refusé : cette action est réservée à l'administrateur.",
                'errors' => [],
            ], 403);
        }

        return $next($request);
    }
}
