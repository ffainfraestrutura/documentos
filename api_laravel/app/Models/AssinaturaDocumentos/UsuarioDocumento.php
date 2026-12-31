<?php

namespace App\Models\AssinaturaDocumentos;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class UsuarioDocumento extends Model
{
    protected $table = 'tbusuario_documento';

    protected $fillable = [
        'documento_id',
        'usuario_matricula',
        'status',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $hidden = ['assinaturas'];

    protected $appends = ['assinatura', 'assinado'];
    
    public function documento()
    {
        return $this->belongsTo(Documento::class, 'documento_id');
    }

    public function isAtivo()
    {
        return $this->status === 'ATIVO';
    }
    
    public function assinaturas()
    {
        return $this->hasMany(Assinatura::class, 'usuario_matricula', 'usuario_matricula');
    }

    public function getAssinaturaAttribute()
    {
        if (!$this->relationLoaded('assinaturas')) {
            return null;
        }

        return $this->assinaturas
            ->where('documento_id', $this->documento_id)
            ->first();
    }
    public function getAssinadoAttribute()
    {
        return $this->assinatura !== null;
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'usuario_matricula', 'matricula');
    }

    public function respostas()
    {
        return $this->hasMany(
            DocumentoRespostaItem::class,
            'usuario_documento_id'
        );
    }
}