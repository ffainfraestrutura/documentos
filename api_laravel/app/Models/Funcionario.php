<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Funcionario extends Model
{
    protected $table = 'bdcorp.tbfuncionario';

    public $timestamps = false;

    protected $primaryKey = 'matricula';
    public $incrementing = false;
}