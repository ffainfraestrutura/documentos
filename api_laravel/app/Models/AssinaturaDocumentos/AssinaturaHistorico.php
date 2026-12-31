<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class AssinaturaHistorico extends Model
{
    protected $table = 'tbassinatura_historico';

    public $timestamps = false;

    protected $fillable = [
        'assinatura_id',
        'evento',
        'motivo',
        'observacao',
        'usuario_matricula',
        'ip',
        'user_agent',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}