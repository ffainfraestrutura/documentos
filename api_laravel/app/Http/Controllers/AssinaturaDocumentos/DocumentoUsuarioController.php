<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\Funcionario;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class DocumentoUsuarioController extends Controller
{
    public function index(Documento $documento)
    {

        $matriculas_assinaturas = $documento->assinaturas()->get()->pluck('usuario_matricula');

        $relacoes = $documento->usuarios()
            ->with('usuario:matricula,nome')
            ->whereNotIn('usuario_matricula', $matriculas_assinaturas)
            ->get();

        $usuarios = $relacoes->map(function ($item) {
            return [
                'matricula' => $item->usuario->matricula ?? $item->usuario_matricula,
                'nome' => $item->usuario->nome ?? 'Usuário não encontrado',
            ];
        })->unique('matricula')->values(); // Garante unicidade e reseta os índices do array

        return response()->json($usuarios);
    }

    public function store(Request $request, Documento $documento)
    {
        $request->validate([
            'matriculas'   => 'required|array',
            'matriculas.*' => 'string',
            'campos'       => 'nullable|array' // Valida apenas como array/objeto de chave-valor
        ]);

        $matriculas = $request->input('matriculas', []);
        $campos     = $request->input('campos', []); // Ex: ["Datas do Curso" => "10, 08 e 09/10/2026"]

        DB::transaction(function () use ($documento, $matriculas, $campos) {

            // Se você precisa do campo_id através do nome/chave do campo no documento:
            // Exemplo: buscando na tabela de campos do documento pela label/nome
            $mapeamentoCampos = DB::table('tbdocumento_campo') // Ajuste o nome da tabela dos campos se necessário
                ->where('documento_id', $documento->id)
                ->whereIn('label', array_keys($campos)) // Ou 'nome' / 'titulo'
                ->pluck('id', 'label'); // [ "Datas do Curso" => 15 ]

            foreach ($matriculas as $matricula) {

                // 1. Garante/obtermos o vínculo usuario_documento
                $usuarioDocumento = UsuarioDocumento::firstOrCreate([
                    'documento_id'      => $documento->id,
                    'usuario_matricula' => $matricula,
                ]);

                // 2. Grava as respostas na tbdocumento_resposta_item
                foreach ($campos as $labelCampo => $valor) {
                    
                    // Pega o ID do campo mapeado (ou $labelCampo se a chave já for o ID)
                    $campoId = $mapeamentoCampos[$labelCampo] ?? null;

                    // Se as chaves enviadas no JSON já forem os IDs dos campos (ex: {"15": "10, 08 e 09/10/2026"}),
                    // basta usar: $campoId = $labelCampo;

                    if ($campoId) {
                        DB::table('tbdocumento_resposta_item')->updateOrInsert(
                            [
                                'usuario_documento_id' => $usuarioDocumento->id,
                                'campo_id'             => $campoId,
                            ],
                            [
                                'valor_texto' => is_string($valor) ? $valor : null,
                                'valor_opcao' => is_numeric($valor) ? (string) $valor : null,
                                'updated_at'  => now(),
                            ]
                        );
                    }
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => "Usuários atribuídos e respostas salvas com sucesso em lote"
        ], 201);
    }

    public function destroy(Request $request, Documento $documento)
    {
        $request->validate([
            'matriculas' => 'required|array'
        ]);

        // 🔍 Verifica se algum já assinou
        $assinados = Assinatura::where('documento_id', $documento->id)
            ->whereIn('usuario_matricula', $request->matriculas)
            ->pluck('usuario_matricula');

        if ($assinados->isNotEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Não é possível remover usuários que já assinaram',
                'usuarios_assinados' => $assinados
            ], 400);
        }

        // 🔍 Busca as vinculações que serão removidas para obter os IDs
        $usuarioDocumentos = UsuarioDocumento::where('documento_id', $documento->id)
            ->whereIn('usuario_matricula', $request->matriculas)
            ->get();

        if ($usuarioDocumentos->isNotEmpty()) {
            $usuarioDocumentoIds = $usuarioDocumentos->pluck('id');

            // 🗑️ Executa a remoção em transação para garantir integridade
            \DB::transaction(function () use ($usuarioDocumentoIds, $documento, $request) {
                // 1. Remove os itens de resposta vinculados
                \DB::table('tbdocumento_resposta_item')
                    ->whereIn('usuario_documento_id', $usuarioDocumentoIds)
                    ->delete();

                // 2. Remove as atribuições dos usuários
                UsuarioDocumento::where('documento_id', $documento->id)
                    ->whereIn('usuario_matricula', $request->matriculas)
                    ->delete();
            });
        }

        return response()->json([
            'success' => true,
            'message' => "Usuários desatribuídos com sucesso"
        ]);
    }

    public function disponiveis(Documento $documento)
    {
        // Pluck já retorna um array de valores únicos se usarmos o unique() da Collection
        $matriculasVinculadas = $documento->usuarios()
            ->pluck('usuario_matricula')
            ->unique()
            ->toArray();

        $disponiveis = Funcionario::whereNotIn('matricula', $matriculasVinculadas)
            ->select('matricula', 'nome')
            ->where('nome', '<>', '')
            ->where('status', '!=', 'Demitido')
            ->groupBy('matricula') // Garante unicidade no nível do Banco de Dados
            ->orderBy('nome', 'asc')
            ->get();

        return response()->json($disponiveis);
    }
}