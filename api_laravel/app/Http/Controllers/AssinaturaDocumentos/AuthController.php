<?php
namespace App\Http\Controllers\AssinaturaDocumentos;
use App\Models\User;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use Illuminate\Http\Request;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'usuario' => 'required|string',
            'senha' => 'required|string',
        ]);

        $user = User::where('usuario', $request->usuario)->first();

        if (!$user || $user->senha !== $request->senha) {
            return response()->json(['message' => 'Credenciais inválidas'], 401);
        }

        $token = JWTAuth::fromUser($user);

        $inGroup = UsuarioGrupo::where('usuario_matricula', $user->matricula)->exists() ? 1 : 0;

        return response()->json([
            'token' => $token,
            'user' => [
                'matricula' => $user->matricula,
                'nome' => $user->nome,
                'role' => $user->role,
                'inGroup' => $inGroup
            ]
        ])->cookie('token', $token, 60 * 24, null, null, false, true, false, 'lax');
        ;
    }

    public function logout()
    {
        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json(['success' => true]);
    }

    public function me()
    {
        $user = Auth::user();

        $inGroup = UsuarioGrupo::where('usuario_matricula', $user->matricula)->exists() ? 1 : 0;

        return response()->json([
            'matricula' => $user->matricula,
            'nome' => $user->nome,
            'role' => $user->role,
            'inGroup' => $inGroup
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate([
            'matricula' => 'required|string',
            'cpf' => 'required|string',
            'senha' => 'required|string|min:6',
            'senha_confirmation' => 'required|string|same:senha',
        ]);

        $user = User::join(
                'bdcorp.tbfuncionario',
                'bdcorp.tbfuncionario.matricula',
                '=',
                'bdcorp.tbusuario.matricula'
            )
            ->where('bdcorp.tbfuncionario.cpf', $request->cpf)
            ->where('bdcorp.tbfuncionario.matricula', $request->matricula)
            ->select('bdcorp.tbusuario.*')
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'Matrícula ou CPF inválido.'
            ], 404);
        }

        $user->senha = $request->senha;
        $user->senha_256 = hash("sha256", $request->senha);
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Senha alterada com sucesso.'
        ]);
    }
}