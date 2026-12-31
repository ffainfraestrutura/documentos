<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class DocumentoCampoOpcao extends Model
{
    protected $table = 'tbdocumento_campo_opcao';

    protected $primaryKey = 'id';

    protected $guarded = [];

    public function campo()
    {
        return $this->belongsTo(
            DocumentoCampo::class,
            'campo_id'
        );
    }
}