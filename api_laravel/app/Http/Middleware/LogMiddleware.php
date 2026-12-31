<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\AssinaturaDocumentos\Log;
use Illuminate\Support\Facades\Auth;

class LogMiddleware
{
    public function handle($request, Closure $next)
    {
        $response = $next($request);

        try {
            Log::create([
                'usuario_matricula' => $request->auth_user->matricula ?? 'ANONIMO',
                'tipo_acao' => $request->method(),
                'tabela_afetada' => $request->path(),
                'registro_after' => [
                    'ip' => $request->ip(),
                ],
            ]);
        } catch (\Exception $e) {
            // evita quebrar a aplicação por causa do log
        }

        return $response;
    }
}