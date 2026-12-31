<?php

namespace App\Http\Middleware;

use Closure;

class AuthCustom
{
    public function handle($request, Closure $next)
    {
        if (!session()->has('user')) {
            return response()->json(['erro' => 'Não autenticado'], 401);
        }

        return $next($request);
    }
}