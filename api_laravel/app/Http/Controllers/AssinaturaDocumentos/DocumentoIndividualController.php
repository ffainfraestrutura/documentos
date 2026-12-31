<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\Funcionario;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use setasign\Fpdi\Fpdi;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use NumberFormatter;

class DocumentoIndividualController extends Controller
{
    use AuthorizesRequests;
    public function index($matricula)
    {
        $user = Auth::user();

        $query = Documento::where('status', 'ATIVO')
            ->where('tipo_abrangencia', 'INDIVIDUAL')
            ->where('destinatario_matricula', $matricula)
            ->with('grupo')
            ->withCount(['assinaturas', 'usuarios']);

        // Se NÃO for admin global → filtra pelos grupos
        if ($user->role !== 'ADMIN') {

            $grupos = UsuarioGrupo::where('usuario_matricula', $user->matricula)
                ->pluck('grupo_id');

            $query->whereIn('grupo_id', $grupos);
        }

        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $documentos = $query->get()->map(function ($doc) use ($baseUrl) {

            $doc->documento = $baseUrl . Storage::url($doc->documento);
            return $doc;
        });

        return response()->json($documentos);
    }
    public function store(Request $request, $matricula)
    {
        $request->validate([
            'titulo' => 'required',
            'grupo_id' => 'required|integer|exists:tbgrupo,id',
            'documento' => 'required|file|mimes:pdf,docx|max:10240',
            'assinatura_funcionario' => 'required|integer',
            'assinatura_rep_legal' => 'nullable|integer',
            'matricula_rep_legal' => 'nullable|string'
        ]);

        $this->authorize('create', [Documento::class, $request->grupo_id]);

        $user = Auth::user();

        if (!$user) {
            abort(401);
        }

        DB::beginTransaction();

        try {

            $file = $request->file('documento');
            $extension = $file->extension();

            $hash = hash_file('sha256', $file->getRealPath());

            $path = $file->storeAs(
                'documentos',
                uniqid() . '.' . $extension,
                'public'
            );

            $documento = Documento::create([
                'titulo' => $request->titulo,
                'descricao' => $request->descricao,
                'grupo_id' => $request->grupo_id,
                'documento' => $path,
                'hash_sha256' => $hash,
                'tipo' => strtoupper($extension),
                'created_by' => $user->matricula,
                'status' => 'ATIVO',
                'tipo_abrangencia' => 'INDIVIDUAL',
                'destinatario_matricula' => $matricula,
                'assinatura_funcionario' => $request->input('assinatura_funcionario', 1),
                'assinatura_rep_legal' => $request->input('assinatura_rep_legal', 0),
                'matricula_rep_legal' => $request->input('matricula_rep_legal'),
            ]);

            if ($extension === 'docx') {

                $response = Http::withHeaders([
                    'X-API-KEY' => env('PYTHON_API_KEY')
                ])->timeout(10)
                    ->attach(
                        'file',
                        Storage::disk('public')->get($path),
                        'template.docx'
                    )
                    ->post(env('PYTHON_API') . '/parse-template');

                if (!$response->successful()) {
                    throw new \Exception(env('PYTHON_API') . '/parse-template');
                }

                $fields = $response->json();

                foreach ($fields as $index => $field) {
                    // A lógica de tipo e preenchimento agora vem pronta do Python

                    $campoId = DB::table('tbdocumento_campo')->insertGetId([
                        'documento_id' => $documento->id,
                        'nome' => $field['name'],
                        'tipo' => $field['type'], // 'text', 'radio', etc.
                        'label' => $field['label'],
                        'obrigatorio' => $field['obrigatorio'] ? 1 : 0,
                        'ordem' => $index,
                        'preenchimento' => $field['preenchimento'], // 'AUTO' ou 'MANUAL'
                        'colunas' => json_encode($field['columns']),
                    ]);

                    if (!empty($field['options'])) {
                        foreach ($field['options'] as $opt) {
                            DB::table('tbdocumento_campo_opcao')->insert([
                                'campo_id' => $campoId,
                                'valor' => $opt['value'],
                                'label' => $opt['label'],
                            ]);
                        }
                    }
                }
            }
            if ($request->input('assinatura_funcionario', 1) != 0) {

                $usuarioDocumento = UsuarioDocumento::insertOrIgnore([
                    [
                        'usuario_matricula' => $matricula,
                        'documento_id' => $documento->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                ]);

            }
            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $documento
            ], 201);

        } catch (\Exception $e) {

            DB::rollBack();

            // 🔥 remove arquivo se deu erro
            if (isset($path)) {
                Storage::disk('public')->delete($path);
            }

            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }
}