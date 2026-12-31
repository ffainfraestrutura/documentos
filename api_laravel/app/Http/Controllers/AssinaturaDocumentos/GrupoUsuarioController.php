<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Grupo;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use App\Models\User;
use App\Http\Controllers\Controller;

class GrupoUsuarioController extends Controller
{
    public function index(Grupo $grupo)
    {

        $matriculas = $grupo->usuarios()->get()->pluck('usuario_matricula');
        $usuarios = User::select('matricula', 'nome')
            ->whereIn('matricula', $matriculas)
            ->groupBy('matricula', 'nome')
            ->orderBy('nome', 'asc')
            ->get();

        return response()->json($usuarios);
    }

    public function store(Request $request, Grupo $grupo)
    {
        $request->validate([
            'matriculas' => 'required|array'
        ]);

        $dados = collect($request->matriculas)->map(function ($matricula) use ($grupo) {
            return [
                'usuario_matricula' => $matricula,
                'grupo_id' => $grupo->id,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        });

        UsuarioGrupo::insertOrIgnore($dados->toArray());

        return response()->json([
            'success' => true,
            'message' => "Usuários atribuídos com sucesso"
        ], 201);
    }

    public function destroy(Request $request, Grupo $grupo)
    {
        $request->validate([
            'matriculas' => 'required|array'
        ]);

        UsuarioGrupo::where('grupo_id', $grupo->id)
            ->whereIn('usuario_matricula', $request->matriculas)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => "Usuários desatribuídos com sucesso"
        ]);
    }

    public function disponiveis(Grupo $grupo)
    {
        $matriculas = UsuarioGrupo::where('grupo_id', $grupo->id)
            ->pluck('usuario_matricula');

        $usuarios = User::select('matricula', 'nome')
            ->where('nome', '<>', '')
            ->whereNotIn('matricula', $matriculas)
            ->groupBy('matricula', 'nome')
            ->orderBy('nome', 'asc')
            ->get();

        return response()->json($usuarios);
    }
}