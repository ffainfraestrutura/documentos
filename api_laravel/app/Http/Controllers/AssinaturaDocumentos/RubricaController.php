<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;

class RubricaController extends Controller
{
    public function index(Request $request)
    {
        $rubricas = DB::connection('mysql2')
            ->table('bdcorp.tbfuncionario')
            ->leftJoin(
                'bdcorp.tbassinaturas',
                'bdcorp.tbfuncionario.matricula',
                '=',
                'bdcorp.tbassinaturas.matricula'
            )
            ->leftJoin(
                'bdcorp.tbfuncionario as funcionario_checker',
                'bdcorp.tbassinaturas.checked_by',
                '=',
                'funcionario_checker.matricula'
            )
            ->select(
                'bdcorp.tbfuncionario.matricula',
                'bdcorp.tbfuncionario.nome',
                'bdcorp.tbfuncionario.ccusto',
                DB::raw('MAX(bdcorp.tbassinaturas.assinado) as assinado'),
                DB::raw('MAX(bdcorp.tbassinaturas.checked) as checked'),
                DB::raw('MAX(funcionario_checker.nome) as checked_by'),
                DB::raw('MAX(funcionario_checker.nome) as checked_by_nome')
            )
            ->where('bdcorp.tbfuncionario.status', 'Ativo')
            ->groupBy(
                'bdcorp.tbfuncionario.matricula',
                'bdcorp.tbfuncionario.nome',
                'bdcorp.tbfuncionario.ccusto'
            )
            ->get();

        return response()->json([
            'data' => $rubricas
        ]);
    }

    public function store(Request $request, string $matricula)
    {
        $request->validate([
            'assinatura' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $file = $request->file('assinatura');
        $fileName = $matricula . '.png';

        try {

            // Envia arquivo
            $saved = Storage::disk('public')->put(
                'assinaturas/' . $fileName,
                file_get_contents($file)
            );

            if (!$saved) {
                return response()->json([
                    'message' => 'Falha ao salvar assinatura no servidor.'
                ], 500);
            }

            // Confirma se o arquivo realmente existe
            if (!Storage::disk('public')->exists('assinaturas/' . $fileName)) {
                return response()->json([
                    'message' => 'Arquivo não encontrado após upload.'
                ], 500);
            }

            $data = [
                'assinado' => 1,
            ];

            // Atualiza ou cria no mysql
            DB::connection('mysql')
                ->table('bdcorp.tbassinaturas')
                ->updateOrInsert(
                    ['matricula' => $matricula],
                    $data
                );

            // Atualiza ou cria no mysql2
            DB::connection('mysql2')
                ->table('bdcorp.tbassinaturas')
                ->updateOrInsert(
                    ['matricula' => $matricula],
                    $data
                );

            return response()->json([
                'message' => 'Assinatura salva com sucesso.',
                'path' => $fileName,
            ], 201);
        } catch (\Throwable $e) {

            return response()->json([
                'message' => 'Erro ao salvar assinatura.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function hasRubrica()
    {
        $matricula = Auth::user()->matricula;

        $rubrica = DB::connection('mysql2')
            ->table('bdcorp.tbassinaturas')
            ->where('matricula', $matricula)
            ->first();

        return $rubrica;
    }

    public function check(string $matricula)
    {
        try {
            $checkedBy = Auth::user()->matricula;

            // Busca os dados do funcionário que está realizando a conferência
            $funcionario = DB::connection('mysql2')
                ->table('bdcorp.tbfuncionario')
                ->where('matricula', $checkedBy)
                ->select('matricula', 'nome')
                ->first();

            if (!$funcionario) {
                return response()->json([
                    'message' => 'Funcionário responsável pela conferência não encontrado.'
                ], 404);
            }

            DB::connection('mysql2')
                ->table('bdcorp.tbassinaturas')
                ->updateOrInsert(
                    ['matricula' => $matricula],
                    [
                        'checked' => 1,
                        'checked_by' => $checkedBy,
                    ]
                );

            DB::connection('mysql')
                ->table('bdcorp.tbassinaturas')
                ->updateOrInsert(
                    ['matricula' => $matricula],
                    [
                        'checked' => 1,
                        'checked_by' => $checkedBy,
                    ]
                );

            return response()->json([
                'message' => 'Rubrica marcada como conferida com sucesso.',
                'matricula' => $matricula,
                'checked' => 1,
                'checked_by' => $funcionario->nome,
                'checked_by_nome' => $funcionario->nome,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Erro ao marcar rubrica como conferida.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
