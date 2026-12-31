<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Grupo;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Facades\Auth;

class GrupoController extends Controller
{
    use AuthorizesRequests;
    public function store(Request $request)
    {
        $this->authorize('create', Grupo::class);

        $request->validate([
            'nome' => 'required',
        ]);

        $grupo = Grupo::create([
            'nome' => $request->nome,
        ]);

        return response()->json([
            'success' => true,
            'data' => $grupo
        ], 201);
    }

    public function index()
    {
        $user = Auth::user();

        $this->authorize('viewAll', Grupo::class);

        $query = Grupo::where('status', 'ATIVO');

        if ($user->role !== 'ADMIN') {

            $grupos_id = UsuarioGrupo::where('usuario_matricula', $user->matricula)
                ->pluck('grupo_id');

            $query->whereIn('id', $grupos_id);
        }

        $grupos = $query->get();

        return response()->json($grupos);
    }

    public function show(Grupo $grupo)
    {
        $this->authorize('view', $grupo);
        return response()->json($grupo);
    }

    public function update(Request $request, Grupo $grupo)
    {
        $this->authorize('manage', $grupo);
        $data = $request->validate([
            'nome' => 'sometimes|string|max:100',
            'status' => 'sometimes|in:ATIVO,INATIVO',
        ]);

        $grupo->update($data);

        return response()->json([
            'message' => 'Grupo atualizado com sucesso',
            'data' => $grupo
        ]);
    }

    public function destroy(Grupo $grupo)
    {
        $this->authorize('delete', Grupo::class);

        $grupo->update([
            'status' => 'INATIVO'
        ]);

        return response()->noContent();
    }

    public function showDocumentos(Grupo $grupo)
    {
        $this->authorize('view', $grupo);
        return response()->json($grupo->documentos);
    }

    public function meGrupos()
    {
        $matricula = auth()->user()->matricula;

        $grupos = Grupo::whereHas('usuarios', function ($query) use ($matricula) {
            $query->where('usuario_matricula', $matricula);
        })->get();

        return response()->json($grupos);
    }
}