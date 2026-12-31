<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class DocumentoCampo extends Model
{
    protected $table = 'tbdocumento_campo';

    protected $primaryKey = 'id';

    protected $guarded = [];

    public function opcoes()
    {
        return $this->hasMany(
            DocumentoCampoOpcao::class,
            'campo_id'
        )->orderBy('ordem');
    }

    public function respostas()
    {
        return $this->hasMany(
            DocumentoRespostaItem::class,
            'campo_id',
            'id'
        );
    }
}