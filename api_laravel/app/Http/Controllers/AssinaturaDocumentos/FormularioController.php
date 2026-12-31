<?php
namespace App\Http\Controllers\AssinaturaDocumentos;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\Funcionario;
use Illuminate\Support\Facades\DB;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Facades\Auth;

class FormularioController extends Controller
{

    use AuthorizesRequests;

    private function getAlterdataInfo($cpf)
    {
        // 🔹 pega lista de empresas
        $empresas = DB::connection('alterdata')
            ->table('wdp.empdp')
            ->pluck('idempresa'); // ou o campo correto

        $ultimoRegistro = null;
        
        foreach ($empresas as $empresa) {
    
            $tabela = 'f' . str_pad($empresa, 5, '0', STR_PAD_LEFT);
    
            // 🔥 verifica se tabela existe (IMPORTANTE)
            if (!DB::connection('alterdata')->getSchemaBuilder()->hasTable('wdp.'.$tabela)) {
                continue;
            }
            
            $registro = DB::connection('alterdata')
                ->table('wdp.' . $tabela)
                ->where('nrcpf', $cpf)
                ->whereNull('dtdemissao')
                ->orderByDesc('cdchamada')
                ->first();
            
            if ($registro) {
    
                // 🔥 pega o mais recente global
                if (
                    !$ultimoRegistro ||
                    $registro->cdchamada > $ultimoRegistro->cdchamada
                ) {
                    $ultimoRegistro = $registro;
                }
            }
        }
    
        return $ultimoRegistro;
    }

    public function show(Documento $documento, $matricula)
    {
        $this->authorize('view', $documento);

        $cpf = Funcionario::where('matricula', $matricula)->value('cpf');

        $userInfos = $this->getAlterdataInfo($cpf);

        // 🔹 Busca campos
        $campos = DB::table('tbdocumento_campo')
            ->where('documento_id', $documento->id)
            ->orderBy('ordem')
            ->get();

        $resultado = [];

        $resultado = $campos->map(function ($campo) use ($userInfos) {

            $item = [
                'name'  => $campo->nome,
                'type'  => $campo->tipo,
                'label' => $campo->label,
            ];
        
            // 🟢 AUTO (preenchido pelo backend)
            if ($campo->preenchimento === 'AUTO') {
                $item['value'] = $userInfos->{$campo->nome} ?? null;
                $item['readonly'] = true;
            }
        
            // 🔵 MANUAL (radio / checkbox)
            if (in_array($campo->tipo, ['radio', 'checkbox'])) {
        
                $item['options'] = DB::table('tbdocumento_campo_opcao')
                    ->where('campo_id', $campo->id)
                    ->get()
                    ->map(function ($opt) {
                        return [
                            'label' => $opt->label,
                            'value' => $opt->valor,
                        ];
                    })
                    ->values();
            }
        
            return $item;
        });

        return response()->json([
            'documento' => [
                'id' => $documento->id,
                'titulo' => $documento->titulo,
                'descricao' => $documento->descricao,
            ],
            'campos' => $resultado
        ]);
    }

    public function salvarRespostas(Request $request, Documento $documento)
    {
        $matricula = Auth::user()->matricula;

        // 🔵 pega vínculo usuário-documento
        $usuarioDocumento = UsuarioDocumento::where([
            'documento_id' => $documento->id,
            'usuario_matricula' => $matricula,
        ])->first();

        // cria se não existir
        if (! $usuarioDocumento) {
            return response()->json([
                'message' => 'Você não está vinculado a esse documento.'
            ], 403);
        }

        // 🔒 valida assinatura corretamente
        $assinou = Assinatura::where([
            'documento_id' => $documento->id,
            'usuario_matricula' => $matricula,
        ])->exists();

        if ($assinou) {
            return response()->json([
                'message' => 'Você já assinou este documento e não pode alterá-lo.'
            ], 403);
        }

        $respostas = $request->input('respostas', []);

        DB::transaction(function () use ($usuarioDocumento, $respostas) {

            foreach ($respostas as $resposta) {

                DB::table('tbdocumento_resposta_item')->updateOrInsert(
                    [
                        'usuario_documento_id' => $usuarioDocumento->id,
                        'campo_id' => $resposta['campo_id'],
                    ],
                    [
                        'valor_texto' => $resposta['valor_texto'] ?? null,
                        'valor_opcao' => $resposta['valor_opcao'] ?? null,
                    ]
                );
            }
        });

        return response()->json([
            'message' => 'Respostas salvas com sucesso'
        ]);
    }

}