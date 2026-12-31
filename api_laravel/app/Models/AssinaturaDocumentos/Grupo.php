<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;

class Grupo extends Model
{
    protected $table = 'tbgrupo';

    protected $fillable = [
        'nome',
        'status'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function documentos()
    {
        return $this->hasMany(Documento::class, 'grupo_id');
    }

    public function usuarios()
    {
        return $this->hasMany(UsuarioGrupo::class, 'grupo_id');
    }

    public function isAtivo()
    {
        return $this->status === 'ATIVO';
    }
}