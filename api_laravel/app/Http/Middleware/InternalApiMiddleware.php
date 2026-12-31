<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class InternalApiMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $apiKey = $request->header('X-INTERNAL-API-KEY');

        if (!$apiKey) {
            return response()->json([
                'message' => 'API Key não informada.'
            ], 401);
        }

        $keys = json_decode(env('INTERNAL_API_KEY', '{}'), true);

        if (!is_array($keys)) {
            return response()->json([
                'message' => 'Configuração de API Key inválida.'
            ], 500);
        }

        foreach ($keys as $sistema => $key) {
            if (hash_equals($key, $apiKey)) {

                // Guarda qual sistema fez a requisição
                $request->attributes->set('internal_system', $sistema);

                return $next($request);
            }
        }

        return response()->json([
            'message' => 'API Key inválida.'
        ], 401);
    }
}