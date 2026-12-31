<?php

namespace App\Policies;

use App\Support\Permissions;

class DocumentoPolicy
{
    public function view($user, $documento)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::pertenceAoGrupo($user, $documento->grupo_id) ||
               Permissions::participaDoDocumento($user, $documento->id);
    }

    public function create($user, $grupoId)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::pertenceAoGrupo($user, $grupoId);
    }

    public function delete($user, $documento)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::isAdminGrupo($user, $documento->grupo_id);
    }

    public function manageUsuarios($user, $documento)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::isAdminGrupo($user, $documento->grupo_id);
    }
}