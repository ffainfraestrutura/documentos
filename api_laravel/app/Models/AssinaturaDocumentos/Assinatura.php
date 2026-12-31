<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class Assinatura extends Model
{
    protected $table = 'tbassinatura';

    protected $primaryKey = 'id';

    public $timestamps = true;

    protected $fillable = [
        'uuid',
        'usuario_matricula',
        'documento_id',
        'imagem_assinatura',
        'documento_pdf',
        'hash_sha256',
        'assinado_em',
        'latitude',
        'longitude',
        'ip',
        'user_agent',
        'language',
        'timezone',
        'screen_width',
        'screen_height',
        'autenticado_em',
        'status',
        'termo_id',
        'termo_versao',
        'data_aceite',
        'termo_hash',
        'browser',
        'os',
        'device'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'browser' => 'array',
        'os' => 'array',
        'device' => 'array',
    ];

    public function documento()
    {
        return $this->belongsTo(Documento::class, 'documento_id');
    }

    // 🔥 Helper
    public function getImagemUrlAttribute()
    {
        return asset('storage/' . $this->imagem_assinatura);
    }
    public function historicos()
    {
        return $this->hasMany(
            AssinaturaHistorico::class,
            'assinatura_id'
        );
    }
    public function termo()
    {
        return $this->belongsTo(
            AssinaturaTermo::class,
            'termo_id',
            'id'
        );
    }
}