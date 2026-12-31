<?php

namespace App\Policies;

use App\Support\Permissions;

class GrupoPolicy
{
    public function view($user, $grupo)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::pertenceAoGrupo($user, $grupo->id);
    }
    public function viewAll($user)
    {
        return Permissions::isAdminGlobal($user);
    }

    public function manage($user, $grupo)
    {
        return Permissions::isAdminGlobal($user) ||
               Permissions::isAdminGrupo($user, $grupo->id);
    }

    public function delete($user)
    {
        return Permissions::isAdminGlobal($user);
    }
    public function create($user)
    {
        return Permissions::isAdminGlobal($user);
    }
}
