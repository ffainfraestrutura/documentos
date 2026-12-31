<?php
namespace App\Support;
class Permissions
{
    public static function isAdminGlobal($user)
    {
        /* return $user->role === 'ADMIN'; */
        return true;
    }

    public static function isAdminGrupo($user, $grupoId)
    {
        return \DB::table('tbusuario_grupo')
            ->where('grupo_id', $grupoId)
            ->where('usuario_matricula', $user->matricula)
            ->where('role', 'ADMIN')
            ->exists();
    }

    public static function pertenceAoGrupo($user, $grupoId)
    {
        return \DB::table('tbusuario_grupo')
            ->where('grupo_id', $grupoId)
            ->where('usuario_matricula', $user->matricula)
            ->exists();
    }

    public static function participaDoDocumento($user, $documentoId)
    {
        return \DB::table('tbusuario_documento')
            ->where('documento_id', $documentoId)
            ->where('usuario_matricula', $user->matricula)
            ->exists();
    }
}