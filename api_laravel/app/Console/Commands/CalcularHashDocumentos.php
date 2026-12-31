<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use App\Models\AssinaturaDocumentos\Documento;

class CalcularHashDocumentos extends Command
{
    protected $signature = 'documentos:calcular-hash';

    protected $description = 'Calcula SHA-256 dos documentos que ainda não possuem hash';


    public function handle()
    {
        $documentos = Documento::whereNull('hash_sha256')
            ->get();


        if ($documentos->isEmpty()) {

            $this->info('Todos os documentos já possuem hash.');

            return Command::SUCCESS;
        }


        $this->info(
            "Encontrados {$documentos->count()} documentos."
        );


        $barra = $this->output->createProgressBar(
            $documentos->count()
        );

        $barra->start();


        foreach ($documentos as $documento) {

            try {

                $arquivo = Storage::disk('public')
                    ->path($documento->documento);


                if (!file_exists($arquivo)) {

                    $this->newLine();

                    $this->warn(
                        "Arquivo não encontrado: {$documento->documento}"
                    );

                    $barra->advance();

                    continue;
                }


                $hash = hash_file(
                    'sha256',
                    $arquivo
                );


                $documento->update([
                    'hash_sha256' => $hash
                ]);


            } catch (\Throwable $e) {

                $this->newLine();

                $this->error(
                    "Erro documento {$documento->id}: {$e->getMessage()}"
                );
            }


            $barra->advance();
        }


        $barra->finish();


        $this->newLine(2);

        $this->info(
            'Processamento concluído.'
        );


        return Command::SUCCESS;
    }
}