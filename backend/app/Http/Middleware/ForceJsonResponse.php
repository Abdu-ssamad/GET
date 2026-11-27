<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Every /api/* request is treated as a JSON request.
 *
 * Without it, an unauthenticated request would try to redirect to a "login"
 * web route (which does not exist here) and return an HTML 500 page.
 */
class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->headers->set('Accept', 'application/json');

        return $next($request);
    }
}
