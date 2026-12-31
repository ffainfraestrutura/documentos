<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\Funcionario;
use App\Http\Controllers\AssinaturaDocumentos\DocumentoController;

#[Signature('assinaturas:migrar-antigas')]
#[Description('Regenera PDFs e hashes das assinaturas antigas')]
class MigrarAssinaturasAntigas extends Command
{
    protected $signature = 'assinaturas:migrar-antigas
    {--limit= : Quantidade máxima de registros para processar}';

    protected $description = 'Regenera PDFs e hashes das assinaturas antigas';
    public function handle()
    {

        $query = Assinatura::whereNull('hash_sha256')
            ->whereNotNull('imagem_assinatura');

        if ($limit = $this->option('limit')) {
            $query->limit($limit);
        }

        $assinaturas = $query->get();

        $this->info("Encontradas {$assinaturas->count()} assinaturas.");

        foreach ($assinaturas as $assinatura) {

            try {

                DB::transaction(function () use ($assinatura) {

                    $documento = Documento::findOrFail(
                        $assinatura->documento_id
                    );

                    $usuarioDocumento = UsuarioDocumento::where([
                        'documento_id' => $documento->id,
                        'usuario_matricula' => $assinatura->usuario_matricula,
                    ])->firstOrFail();


                    $funcionario = Funcionario::where(
                        'matricula',
                        $assinatura->usuario_matricula
                    )->firstOrFail();


                    $controller = new DocumentoController();


                    $pdfContent = $controller->gerarConteudoPdfSigned(
                        $documento,
                        $usuarioDocumento,
                        $funcionario,
                        $assinatura->imagem_assinatura,
                        $assinatura->created_at ?? now(),
                        $assinatura->latitude,
                        $assinatura->longitude
                    );


                    $hash = hash(
                        'sha256',
                        $pdfContent
                    );


                    $nomePdf =
                        'doc_' .
                        $documento->id .
                        '_' .
                        $assinatura->usuario_matricula .
                        '_' .
                        time() .
                        '.pdf';


                    $caminho =
                        'documentos_assinados/' . $nomePdf;


                    Storage::disk('public')
                        ->put($caminho, $pdfContent);


                    $assinatura->update([
                        'documento_pdf' => $caminho,
                        'hash_sha256' => $hash,
                        'assinado_em' => $assinatura->created_at
                    ]);

                });


                $this->info(
                    "OK assinatura {$assinatura->id}"
                );


            } catch (\Throwable $e) {

                Log::error(
                    'Erro migrando assinatura antiga',
                    [
                        'assinatura_id' => $assinatura->id,
                        'erro' => $e->getMessage()
                    ]
                );


                $this->error(
                    "ERRO {$assinatura->id}: {$e->getMessage()}"
                );
            }
        }
    }
}