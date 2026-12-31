<?php

namespace App\Models\AssinaturaDocumentos;

use Illuminate\Database\Eloquent\Model;

class AssinaturaTermo extends Model
{
    protected $table = 'tbassinatura_termo';

    protected $primaryKey = 'id';

    public $timestamps = false;

    protected $fillable = [
        'versao',
        'titulo',
        'conteudo',
        'ativo',
        'data_criacao',
        'data_publicacao',
        'hash_sha256',
    ];

    protected $casts = [
        'ativo' => 'boolean',
        'data_criacao' => 'datetime',
        'data_publicacao' => 'datetime',
    ];

    /**
     * Retorna o termo atualmente ativo.
     */
    public static function ativo(): ?self
    {
        return self::query()
            ->where('ativo', true)
            ->orderByDesc('data_publicacao')
            ->orderByDesc('id')
            ->first();
    }

    /**
     * Assinaturas que utilizaram este termo.
     */
    public function assinaturas()
    {
        return $this->hasMany(
            Assinatura::class,
            'termo_id'
        );
    }
}