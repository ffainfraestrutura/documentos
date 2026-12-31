<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AssinaturaDocumentos\AuthController;
use App\Http\Controllers\AssinaturaDocumentos\DocumentoController;
use App\Http\Controllers\AssinaturaDocumentos\DocumentoIndividualController;
use App\Http\Controllers\AssinaturaDocumentos\AssinaturaTermoController;
use App\Http\Controllers\AssinaturaDocumentos\AssinaturaController;
use App\Http\Controllers\AssinaturaDocumentos\GrupoController;
use App\Http\Controllers\AssinaturaDocumentos\RubricaController;
use App\Http\Controllers\AssinaturaDocumentos\GrupoUsuarioController;
use App\Http\Controllers\AssinaturaDocumentos\FuncionariosController;
use App\Http\Controllers\AssinaturaDocumentos\DocumentoUsuarioController;

// 🔓 Login
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

// SSO adapter: consume the central panel JWT and issue the local JWT/cookies payload.
Route::get('/sso', function (\Illuminate\Http\Request $request) {
    $token = $request->cookie('auth_token');
    if (!$token) return response()->json(['message' => 'Sessão central ausente'], 401);
    try {
        $parts = explode('.', $token);
        if (count($parts) !== 3) throw new \RuntimeException('Token inválido');
        $decode = static function ($value) {
            $value = strtr($value, '-_', '+/');
            $value .= str_repeat('=', (4 - strlen($value) % 4) % 4);
            return json_decode(base64_decode($value), true);
        };
        $header = $decode($parts[0]);
        $claims = $decode($parts[1]);
        $secret = env('PHP_JWT_SECRET', env('JWT_SECRET'));
        $signature = base64_decode(strtr($parts[2], '-_', '+/'));
        if (($header['alg'] ?? '') !== 'HS256' || !hash_equals(hash_hmac('sha256', $parts[0] . '.' . $parts[1], $secret, true), $signature) || ($claims['iss'] ?? '') !== 'painel-telecom.com' || (int)($claims['exp'] ?? 0) <= time()) {
            throw new \RuntimeException('Token inválido');
        }
        $redis = new \Redis();
        $redis->connect(env('REDIS_HOST', 'redis'), (int) env('REDIS_PORT', 6379));
        if (!$redis->exists('jwt_session:' . hash('sha256', $token))) return response()->json(['message' => 'Sessão central expirada'], 401);
        $matricula = trim((string) ($claims['data']['login'] ?? ''));
        $user = \App\Models\User::where('matricula', $matricula)->first();
        if (!$user) return response()->json(['message' => 'Usuário não cadastrado no Documentos'], 403);
        $inGroup = \App\Models\AssinaturaDocumentos\UsuarioGrupo::where('usuario_matricula', $user->matricula)->exists() ? 1 : 0;
        return response()->json(['token' => \Tymon\JWTAuth\Facades\JWTAuth::fromUser($user), 'user' => ['matricula' => $user->matricula, 'nome' => $user->nome, 'role' => $user->role, 'inGroup' => $inGroup]]);
    } catch (\Throwable $e) {
        return response()->json(['message' => 'Sessão SSO inválida'], 401);
    }
});

//Route::get('/assinatura-documentos/documentos/{documento}/assinatura/{usuario}', [DocumentoController::class, 'pdfAssinado']);
Route::get('/assinatura-documentos/documentos/{documento}/preview/{matricula}', [DocumentoController::class, 'preview']); #done
Route::get('/assinatura-documentos/documentos/{documento}/pdf/{matricula}', [DocumentoController::class, 'gerarDocumento']); #done
Route::get(
    '/assinatura-documentos/validar-documento/{uuid}',
    [DocumentoController::class, 'validarDocumento']
);
Route::middleware("internal.api")->post("/assinatura-documentos/internal/{funcionario}/documentos/individual", [\App\Http\Controllers\AssinaturaDocumentos\DocumentoIndividualController::class, "store"]);

// 🔒 Rotas protegidas
Route::middleware('jwt.auth')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::prefix('assinatura-documentos')->group(function () {
        
        Route::get('/centros-custo', [FuncionariosController::class, 'centrosCusto']);

        Route::prefix('me')->group(function () {
            Route::get('/', [AuthController::class, 'me']);
            Route::get('/grupos', [GrupoController::class, 'meGrupos']);
            Route::get('/documentos', [DocumentoController::class, 'meDocumentos']);
            Route::get('/documentos/pendentes', [DocumentoController::class, 'meDocumentosPendentes']);
            Route::get('/documentos/assinados', [DocumentoController::class, 'meDocumentosAssinados']);
        });

        Route::prefix('grupos')->group(function () {

            Route::get('/', [GrupoController::class, 'index']); #done
            Route::post('/', [GrupoController::class, 'store']); #done

            Route::get('/{grupo}', [GrupoController::class, 'show']); #done
            Route::patch('/{grupo}', [GrupoController::class, 'update']); #done
            Route::delete('/{grupo}', [GrupoController::class, 'destroy']); #done

            Route::get('/{grupo}/documentos', [GrupoController::class, 'showDocumentos']); #done

            Route::get('/{grupo}/usuarios', [GrupoUsuarioController::class, 'index']); #done
            Route::post('/{grupo}/usuarios', [GrupoUsuarioController::class, 'store']); #done
            Route::delete('/{grupo}/usuarios', [GrupoUsuarioController::class, 'destroy']); #done

            Route::get('/{grupo}/usuarios-disponiveis', [GrupoUsuarioController::class, 'disponiveis']); #done

        });

        Route::prefix('documentos')->group(function () {
            Route::get('/', [DocumentoController::class, 'index']); #done
            Route::post('/', [DocumentoController::class, 'store']); #done

            Route::get('/inativos', [DocumentoController::class, 'documentosInativos']); #done
            Route::get('/nao-assinados', [DocumentoController::class, 'naoAssinados']);
            Route::get('/assinados', [DocumentoController::class, 'assinados']);

            Route::get('/{documento}', [DocumentoController::class, 'show']); #done
            Route::patch('/{documento}', [DocumentoController::class, 'update']); #done
            Route::delete('/{documento}', [DocumentoController::class, 'destroy']); #done

            Route::post('/{documento}/assinaturas', [AssinaturaController::class, 'store']); #done
            Route::post('/{documento}/v2/assinaturas', [AssinaturaController::class, 'storeV2']); #done
            Route::get('/{documento}/assinaturas', [AssinaturaController::class, 'index']); #to do

            Route::get('/{documento}/formulario/{matricula}', [DocumentoController::class, 'getFields']); #to do
            Route::post('/{documento}/formulario/respostas', [DocumentoController::class, 'salvarRespostas']); #done

            Route::get('/{documento}/usuarios', [DocumentoUsuarioController::class, 'index']); #done
            Route::post('/{documento}/usuarios', [DocumentoUsuarioController::class, 'store']); #done
            Route::delete('/{documento}/usuarios', [DocumentoUsuarioController::class, 'destroy']); #done
            Route::get('/{documento}/usuarios-disponiveis', [DocumentoUsuarioController::class, 'disponiveis']); #done

        });

        Route::prefix('rubricas')->group(function () {
            Route::get('/', [RubricaController::class, 'index']); #done
            Route::get('/hasRubrica', [RubricaController::class, 'hasRubrica']); #done
            Route::post('/{matricula}', [RubricaController::class, 'store']); #done
            Route::patch('/{matricula}/check', [RubricaController::class, 'check']);
        });

        Route::prefix('termos')->group(function () {
            Route::get('/ativo', [AssinaturaTermoController::class, 'buscarTermoAtivo']); #done
        });

        Route::prefix('funcionarios')->group(function () {
            Route::get('/', [FuncionariosController::class, 'index']); #done
            Route::get('/{funcionario}', [FuncionariosController::class, 'show']); #done
            Route::get('/{funcionario}/documentos', [FuncionariosController::class, 'documentos']); #done
            Route::post('/{funcionario}/documentos', [FuncionariosController::class, 'associarDocumentos']); #done
            Route::delete('/{funcionario}/documentos', [FuncionariosController::class, 'desassociarDocumentos']); #done
            Route::delete('/{funcionario}/assinaturas/{assinatura}', [AssinaturaController::class, 'delete']); #done
            Route::get('/{funcionario}/documentos/disponiveis', [FuncionariosController::class, 'documentosDisponiveis']); #done
            Route::get('/{funcionario}/documentos/associados', [FuncionariosController::class, 'documentosAssociados']); #done
            Route::get('/{funcionario}/documentos/pendentes', [FuncionariosController::class, 'documentosPendentes']); #done
            Route::get('/{funcionario}/documentos/assinados', [FuncionariosController::class, 'documentosAssinados']); #done
            Route::get('/{funcionario}/documentos/individual', [DocumentoIndividualController::class, 'index']); #done
            Route::post('/{funcionario}/documentos/individual', [DocumentoIndividualController::class, 'store']); #done
        });
    });
});
