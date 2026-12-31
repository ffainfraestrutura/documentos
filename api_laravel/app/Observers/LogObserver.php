<?php

namespace App\Observers;

use App\Models\AssinaturaDocumentos\Log;
use Illuminate\Support\Facades\Auth;

class LogObserver
{

    private function getUserMatricula()
    {
        // Auth::user() recupera o model do usuário que enviou o token JWT
        $user = Auth::user();
    
        return $user ? $user->matricula : 'SISTEMA';
    }

    public function created($model)
    {
        Log::create([
            'usuario_matricula' => $this->getUserMatricula(),
            'tipo_acao' => 'CREATE',
            'tabela_afetada' => $model->getTable(),
            'registro_id' => $model->getKey(),
            'registro_after' => $model->toArray(),
        ]);
    }

    public function updated($model)
    {
        Log::create([
            'usuario_matricula' => $this->getUserMatricula(),
            'tipo_acao' => 'UPDATE',
            'tabela_afetada' => $model->getTable(),
            'registro_id' => $model->getKey(),
            'registro_before' => $model->getOriginal(),
            'registro_after' => $model->getChanges(),
        ]);
    }

    public function deleted($model)
    {
        Log::create([
            'usuario_matricula' => $this->getUserMatricula(),
            'tipo_acao' => 'DELETE',
            'tabela_afetada' => $model->getTable(),
            'registro_id' => $model->getKey(),
            'registro_before' => $model->toArray(),
        ]);
    }
}