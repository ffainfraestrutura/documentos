<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class DocumentoRespostaItem extends Model
{
    protected $table = 'tbdocumento_resposta_item';

    protected $primaryKey = 'id';

    protected $guarded = [];

    public function campo()
    {
        return $this->belongsTo(
            DocumentoCampo::class,
            'campo_id'
        );
    }

    public function usuarioDocumento()
    {
        return $this->belongsTo(
            UsuarioDocumento::class,
            'usuario_documento_id'
        );
    }
}