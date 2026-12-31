<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\AssinaturaHistorico;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\AssinaturaDocumentos\AssinaturaTermo;
use App\Models\Funcionario;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Http;

class AssinaturaController extends Controller
{
    private function verificarRubricaExistente(string $matricula): void
    {
        $path = 'assinaturas/' . $matricula . '.png';
        if (!\Illuminate\Support\Facades\Storage::disk('public')->exists($path)) {
            throw new \Exception("Rubrica não encontrada para matrícula: {$matricula}");
        }
    }

    private function registrarHistorico(
        Assinatura $assinatura,
        string $evento,
        ?string $motivo,
        ?string $observacao,
        Request $request
    ): void {

        AssinaturaHistorico::create([
            'assinatura_id' => $assinatura->id,
            'evento' => $evento,
            'motivo' => $motivo,
            'observacao' => $observacao,
            'usuario_matricula' => Auth::user()->matricula,
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'created_at' => now(),
        ]);
    }


    public function index(Documento $documento)
    {
        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $usuarios = UsuarioDocumento::with([
            'usuario.funcionario',
            'assinaturas' => function ($query) {
                $query->where('status', 'ATIVA');
            },
            'documento',
            'respostas' => function ($query) {
                $query->whereHas('campo', function ($campoQuery) {
                    $campoQuery->where('preenchimento', 'MANUAL');
                });
            },
            'respostas.campo.opcoes',
        ])
            ->where('documento_id', $documento->id)
            ->get()
            ->map(function ($usuario) use ($baseUrl) {

                $camposExtras = $usuario->respostas
                    ->map(function ($resposta) {
                        $campo = $resposta->campo;

                        if (!$campo) {
                            return null;
                        }

                        $opcaoSelecionada = $campo->opcoes
                            ->firstWhere('valor', $resposta->valor_opcao);

                        return [
                            'campo_id' => $campo->id,
                            'nome' => $campo->nome,
                            'label' => $campo->label,
                            'tipo' => $campo->tipo,
                            'valor_texto' => $resposta->valor_texto,
                            'valor_opcao' => $resposta->valor_opcao,
                            'opcao_label' => $opcaoSelecionada?->label,
                            'preenchido_por' => $resposta->preenchido_por,
                        ];
                    })
                    ->filter()
                    ->values();

                return [
                    'usuario_matricula' => $usuario->usuario_matricula,
                    'nome' => $usuario->usuario?->nome ?? 'Anonimo',
                    'centro_custo' => $usuario->usuario?->funcionario?->ccusto ?? null,
                    'status' => $usuario->assinado ? 'ASSINADO' : 'PENDENTE',
                    'assinado' => $usuario->assinado,
                    'criado_em' => $usuario->documento?->created_at,
                    'assinado_em' => $usuario->assinatura?->created_at,
                    'arquivo_assinatura' => $usuario->assinatura
                        ? $baseUrl . "/api/assinatura-documentos/documentos/{$usuario->documento_id}/pdf/{$usuario->usuario_matricula}"
                        : null,
                    'documento' => $usuario->documento?->documento,
                    'campos_extras' => $camposExtras,
                ];
            });

        return response()->json($usuarios);
    }


    public function store(Request $request, Documento $documento)
    {
        // 1. Validação dos dados recebidos
        $request->validate([
            'imagem_assinatura' => 'required|file|mimes:png,jpg,jpeg|max:10240',

            'confirmationPassword' => 'required|string',

            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',

            'userAgent' => 'nullable|string|max:1000',
            'language' => 'nullable|string|max:20',
            'timezone' => 'nullable|string|max:100',
            'screenWidth' => 'nullable|integer',
            'screenHeight' => 'nullable|integer',
            'browser' => 'nullable|string',
            'os' => 'nullable|string',
            'device' => 'nullable|string',
        ]);


        $user = Auth::user();
        $matricula = $user->matricula;

        // ✅ 2. VERIFICA SE O USUÁRIO JÁ ASSINOU ESTE DOCUMENTO
        $assinaturaExistente = Assinatura::where([
            'usuario_matricula' => $matricula,
            'documento_id' => $documento->id,
        ])->first();

        if ($assinaturaExistente) {
            return response()->json([
                'message' => 'Este documento já foi assinado por você.',
                'assinatura_id' => $assinaturaExistente->id,
                'assinado_em' => $assinaturaExistente->assinado_em,
            ], 409); // 409 Conflict
        }

        if (!($request->confirmationPassword == $user->senha)) {
            return response()->json([
                'message' => 'Senha inválida.'
            ], 401);
        }

        try {
            $this->verificarRubricaExistente($matricula);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Rubrica não encontrada para este funcionário.',
                'error' => $e->getMessage()
            ], 404);
        }

        // ✅ NOVA VERIFICAÇÃO: Rubrica do representante legal (se necessário)
        if ($documento->assinatura_rep_legal == 1 && !empty($documento->matricula_rep_legal)) {
            try {
                $this->verificarRubricaExistente($documento->matricula_rep_legal);
            } catch (\Exception $e) {
                return response()->json([
                    'message' => 'Rubrica do representante legal não encontrada.',
                    'error' => $e->getMessage()
                ], 404);
            }
        }
        $now = now();

        $termo = AssinaturaTermo::ativo();

        if (!$termo) {
            return response()->json([
                'message' => 'Nenhum termo de responsabilidade ativo foi encontrado.'
            ], 500);
        }

        DB::beginTransaction();

        try {
            // 2. Salva a imagem original da assinatura
            $pathImagem = $request->file('imagem_assinatura')->store('imagem_assinatura', 'public');

            // 3. Garante que o usuário tem vínculo válido com o documento
            $usuarioDocumento = UsuarioDocumento::where([
                'documento_id' => $documento->id,
                'usuario_matricula' => $matricula,
            ])->firstOrFail();
            // 4. Busca informações do funcionário
            $funcionario = Funcionario::where('matricula', $matricula)->firstOrFail();
            $DocumentoController = new DocumentoController;
            // 5. Gera o PDF assinado dinamicamente (Conteúdo bruto do PDF em memória)
            $pdfContent = $DocumentoController->gerarConteudoPdfSigned(
                $documento,
                $usuarioDocumento,
                $funcionario,
                $pathImagem,
                $now,
                $request->latitude,
                $request->longitude
            );

            // 6. Calcula o Hash SHA-256 do arquivo PDF gerado
            $hashSha256 = hash('sha256', $pdfContent);

            // 7. Define nome único e salva o PDF em /storage/app/public/documentos_assinados
            $nomePdf = 'doc_' . $documento->id . '_' . $matricula . '_' . time() . '.pdf';
            $caminhoRelativoPdf = 'documentos_assinados/' . $nomePdf;

            Storage::disk('public')->put($caminhoRelativoPdf, $pdfContent);

            // 8. Salva o registro na tabela tbassinatura
            $assinatura = Assinatura::create([
                'uuid' => (string) Str::uuid(),

                'usuario_matricula' => $matricula,
                'documento_id' => $documento->id,

                'imagem_assinatura' => $pathImagem,
                'documento_pdf' => $caminhoRelativoPdf,
                'termo_id' => $termo->id,
                'termo_versao' => $termo->versao,
                'data_aceite' => $now,
                'hash_sha256' => $hashSha256,
                'termo_hash' => $termo->sha_256,
                'assinado_em' => $now,
                'autenticado_em' => $now,


                'latitude' => $request->latitude,
                'longitude' => $request->longitude,

                'ip' => $request->ip(),

                'user_agent' => $request->userAgent,

                'language' => $request->language,

                'timezone' => $request->timezone,

                'screen_width' => $request->screenWidth,

                'screen_height' => $request->screenHeight,
                'browser' => $request->filled('browser')
                    ? json_decode($request->browser, true)
                    : null,

                'os' => $request->filled('os')
                    ? json_decode($request->os, true)
                    : null,

                'device' => $request->filled('device')
                    ? json_decode($request->device, true)
                    : null,
            ]);

            $this->registrarHistorico(
                $assinatura,
                'ASSINADA',
                'Assinatura realizada.',
                null,
                $request
            );

            // 9. Atualiza o status do vínculo no usuario_documento (se aplicável)
            $usuarioDocumento->update(['assinado' => true]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Documento assinado e gerado com sucesso.',
                'data' => $assinatura
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            // Se a imagem ou PDF foram salvos no disk antes da falha, faz a limpeza
            if (isset($pathImagem)) {
                Storage::disk('public')->delete($pathImagem);
            }
            if (isset($caminhoRelativoPdf)) {
                Storage::disk('public')->delete($caminhoRelativoPdf);
            }

            Log::error('Erro ao assinar e gerar documento', [
                'documento_id' => $documento->id,
                'matricula' => $matricula,
                'erro' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Falha ao processar assinatura: ' . $e->getMessage()
            ], 500);
        }
    }

    public function delete(Request $request, Funcionario $funcionario, Assinatura $assinatura)
    {
        $request->validate([
            'motivo' => 'nullable|string|max:255',
            'observacao' => 'nullable|string',
        ]);

        if ($assinatura->usuario_matricula !== $funcionario->matricula) {
            return response()->json([
                'message' => 'Esta assinatura não pertence ao funcionário informado.'
            ], 403);
        }

        if ($assinatura->status === 'INATIVA') {
            return response()->json([
                'message' => 'Esta assinatura já está inativada.'
            ], 409);
        }

        try {

            $assinatura->update([
                'status' => 'INATIVA',
                'updated_at' => now(),
            ]);

            AssinaturaHistorico::create([
                'assinatura_id' => $assinatura->id,
                'evento' => 'INATIVADA',
                'motivo' => $request->input('motivo') ?? 'Assinatura inativada.',
                'observacao' => $request->input('observacao'),
                'usuario_matricula' => Auth::user()->matricula,
                'ip' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'created_at' => now(),
            ]);

            UsuarioDocumento::where([
                'documento_id' => $assinatura->documento_id,
                'usuario_matricula' => $assinatura->usuario_matricula,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Assinatura inativada com sucesso.'
            ]);

        } catch (\Throwable $e) {

            DB::rollBack();

            Log::error('Erro ao inativar assinatura', [
                'assinatura_id' => $assinatura->id,
                'funcionario' => $funcionario->matricula,
                'erro' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Falha ao inativar assinatura.'
            ], 500);
        }
    }
}