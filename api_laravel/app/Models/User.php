<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{

    protected $table = 'bdcorp.tbusuario';

    // Se a sua chave primária não for o padrão 'id', mantenha isso:
    protected $primaryKey = 'id_usuario';

    public $timestamps = false;

    protected $fillable = [
        'usuario',
        'senha',
        'matricula',
        'nome',
        'email',
    ];

    protected $hidden = [
        'senha'
    ];
    // Se o campo da senha no seu banco não se chamar 'password', 
    // você precisa avisar o Laravel qual é o campo:
    public function getAuthPassword()
    {
        return $this->senha;
    }

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    public function funcionario()
    {
        return $this->hasOne(Funcionario::class, 'matricula', 'matricula');
    }
    public function getRoleAttribute()
    {
        return $this->assinatura_documentos == 2 ? 'ADMIN' : 'USER';
    }
}