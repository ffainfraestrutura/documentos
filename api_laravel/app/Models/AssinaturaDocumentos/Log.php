<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class Log extends Model
{
    protected $table = 'tblog';

    public $timestamps = false; // não tem updated_at

    protected $fillable = [
        'usuario_matricula',
        'tipo_acao',
        'tabela_afetada',
        'registro_id',
        'registro_before',
        'registro_after',
    ];

    protected $casts = [
        'registro_before' => 'array',
        'registro_after' => 'array',
        'created_at' => 'datetime',
    ];
}