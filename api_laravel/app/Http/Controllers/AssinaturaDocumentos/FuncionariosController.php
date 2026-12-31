<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use App\Models\Funcionario;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class FuncionariosController extends Controller
{
    public function index()
    {
        $funcionarios = Funcionario::select('idtbfuncionario', 'matricula', 'nome', 'ccusto', 'status')
            ->whereNot('status', ' ')
            ->whereNot('nome', ' ')
            ->orderByRaw("CASE WHEN status = 'Ativo' THEN 0 ELSE 1 END")
            ->orderBy('status', 'asc')
            ->orderBy('nome', 'asc')
            ->get();

        return response()->json($funcionarios);
    }

    public function show(Funcionario $funcionario)
    {
        return response()->json([
            'id' => $funcionario->idtbfuncionario,
            'matricula' => $funcionario->matricula,
            'nome' => $funcionario->nome,
            'email' => $funcionario->email,
            'status' => $funcionario->status,
            'cargo' => $funcionario->cargo,
            'setor' => $funcionario->ccusto,
            'admissao' => $funcionario->dtadmissao,
            'demissao' => $funcionario->dtdemissao,
        ]);
    }

    public function documentos(Funcionario $funcionario)
    {

        $associacao = UsuarioDocumento::where('usuario_matricula', $funcionario->matricula)
            ->with('documento')
            ->with('assinaturas')
            ->get();

        return response()->json($associacao);
    }

    public function documentosAssociados(Funcionario $funcionario)
    {

        $associacao = UsuarioDocumento::where('usuario_matricula', $funcionario->matricula)
            ->with([
                'assinaturas',
                'documento.grupo'
            ])
            ->get()
            ->filter(function ($item) {
                return !$item->assinado;
            })
            ->values();

        return response()->json($associacao);
    }

    public function documentosPendentes(Funcionario $funcionario)
    {

        $associacao = UsuarioDocumento::where('usuario_matricula', $funcionario->matricula)
            ->with([
                'assinaturas',
                'documento.grupo'
            ])
            ->get()
            ->filter(function ($item) {
                return (!$item->assinado && $item->documento->status == "ATIVO");
            })
            ->values();

        return response()->json($associacao);
    }

    public function documentosAssinados(Funcionario $funcionario)
    {
        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $associacao = UsuarioDocumento::where('usuario_matricula', $funcionario->matricula)
            ->with([
                'assinaturas',
                'documento.grupo'
            ])
            ->get()
            ->filter(function ($item) {
                return $item->assinado && $item->assinatura->status === "ATIVA";
            })
            ->map(function ($item) use ($baseUrl, $funcionario) {

                return [
                    ...$item->toArray(),
                    'arquivo_assinatura' => $baseUrl . "/api/assinatura-documentos/documentos/{$item->documento->id}/pdf/{$funcionario->matricula}",
                ];
            })
            ->values();

        return response()->json($associacao);
    }

    public function associarDocumentos(Request $request, Funcionario $funcionario)
    {
        $request->validate([
            'documentos' => 'required|array'
        ]);

        $dados = collect($request->documentos)->map(function ($documento) use ($funcionario) {
            return [
                'usuario_matricula' => $funcionario->matricula,
                'documento_id' => $documento,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        });

        UsuarioDocumento::insertOrIgnore($dados->toArray());

        return response()->json([
            'success' => true,
            'message' => "Documentos atribuídos com sucesso"
        ], 201);
    }

    public function desassociarDocumentos(Request $request, Funcionario $funcionario)
    {
        $request->validate([
            'documentos' => 'required|array'
        ]);

        // 🔍 Verifica se algum já assinou
        $assinados = Assinatura::where('usuario_matricula', $funcionario->matricula)
            ->whereIn('documento_id', $request->documentos)
            ->pluck('documento_id');

        if ($assinados->isNotEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Não é possível remover documentos já assinados',
                'documentos_assinados' => $assinados
            ], 400);
        }

        // ✅ Remove apenas se ninguém assinou
        UsuarioDocumento::where('usuario_matricula', $funcionario->matricula)
            ->whereIn('documento_id', $request->documentos)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => "Documentos desatribuídos com sucesso"
        ]);
    }

    public function centrosCusto()
        {
            $user = Auth::user();

            abort_unless($user, 403);

            $centrosCusto = DB::table('bdcorp.tbfuncionario as tf')
                ->whereNotNull('tf.ccusto')
                ->where('tf.ccusto', '<>', '')
                ->distinct()
                ->orderBy('tf.ccusto')
                ->pluck('tf.ccusto');

            return response()->json($centrosCusto);
        }

}
