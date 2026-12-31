<?php

namespace App\Policies;

use App\Support\Permissions;

class AssinaturaPolicy
{
    public function sign($user, $documento)
    {
        return Permissions::participaDoDocumento($user, $documento->id);
    }

    public function view($user, $documento)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::isAdminGrupo($user, $documento->grupo_id);
    }
}
