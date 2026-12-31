<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class Documento extends Model
{
    protected $table = 'tbdocumento';

    protected $fillable = [
        'titulo',
        'descricao',
        'grupo_id',
        'documento',
        'hash_sha256',
        'tipo',
        'created_by',
        'inactivated_at',
        'status',
        'assinatura_rep_legal',
        'matricula_rep_legal',
        'tipo_abrangencia',
        'destinatario_matricula'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class, 'grupo_id');
    }

    public function assinaturas()
    {
        return $this->hasMany(Assinatura::class, 'documento_id');
    }
    public function usuarios()
    {
        return $this->hasMany(UsuarioDocumento::class, 'documento_id');
    }

    public function getDocumentoUrlAttribute()
    {
        return asset('storage/' . $this->documento);
    }

    public function isAtivo()
    {
        return $this->status === 'ATIVO';
    }

    public function usuario()
    {
        // Especificamos a FK local e a PK lá no banco mysql2
        return $this->belongsTo(\App\Models\User::class, 'usuario_matricula', 'matricula');
    }

    public function camposManuais()
    {
        return $this->hasMany(DocumentoCampo::class, 'documento_id')
            ->where('preenchimento', 'MANUAL')
            ->orderBy('ordem');
    }
}