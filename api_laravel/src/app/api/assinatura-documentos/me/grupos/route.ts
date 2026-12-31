import { withAuth } from "@/lib/auth/jwt";
import { queryMain } from "@/lib/db/mysql";
import type { Grupo } from "@/types";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const grupos = await queryMain<Grupo>(
      `SELECT g.* FROM tbgrupo g
       INNER JOIN tbusuario_grupo ug ON ug.grupo_id = g.id
       WHERE ug.usuario_matricula = ?`,
      [user.matricula]
    );
    return Response.json(grupos);
  });
}
