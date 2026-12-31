import { withAuth } from "@/lib/auth/jwt";
import { queryMain } from "@/lib/db/mysql";
import { canViewGrupo, forbidden, json } from "@/lib/permissions";
import type { User } from "@/types";

type RouteParams = { params: Promise<{ grupo: string }> };

export async function GET(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canViewGrupo(user, id))) return forbidden();

    const vinculados = await queryMain<{ usuario_matricula: string }>(
      "SELECT usuario_matricula FROM tbusuario_grupo WHERE grupo_id = ?",
      [id]
    );
    const exclude = vinculados.map((v) => v.usuario_matricula);

    let usuarios: Pick<User, "matricula" | "nome">[];
    if (exclude.length === 0) {
      usuarios = await queryMain(
        `SELECT matricula, nome FROM bdcorp.tbusuario
         WHERE nome <> '' GROUP BY matricula, nome ORDER BY nome ASC`
      );
    } else {
      const ph = exclude.map(() => "?").join(",");
      usuarios = await queryMain(
        `SELECT matricula, nome FROM bdcorp.tbusuario
         WHERE nome <> '' AND matricula NOT IN (${ph})
         GROUP BY matricula, nome ORDER BY nome ASC`,
        exclude
      );
    }
    return json(usuarios);
  });
}
