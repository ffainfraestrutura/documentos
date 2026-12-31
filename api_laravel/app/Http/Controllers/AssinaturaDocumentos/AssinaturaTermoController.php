<?php

namespace App\Http\Controllers\AssinaturaDocumentos;
use App\Models\AssinaturaDocumentos\AssinaturaTermo;

class AssinaturaTermoController
{
    public function buscarTermoAtivo()
    {
        $termo = AssinaturaTermo::ativo();

        if (!$termo) {
            return response()->json([
                'message' => 'Nenhum termo ativo encontrado.'
            ], 404);
        }

        return response()->json($termo);
    }
}