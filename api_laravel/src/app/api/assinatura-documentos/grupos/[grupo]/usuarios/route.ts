import { withAuth } from "@/lib/auth/jwt";
import { executeMain, queryMain } from "@/lib/db/mysql";
import { canViewGrupo, forbidden, json } from "@/lib/permissions";
import type { User } from "@/types";

type RouteParams = { params: Promise<{ grupo: string }> };

export async function GET(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canViewGrupo(user, id))) return forbidden();
    const matriculas = await queryMain<{ usuario_matricula: string }>(
      "SELECT usuario_matricula FROM tbusuario_grupo WHERE grupo_id = ?",
      [id]
    );
    if (matriculas.length === 0) return json([]);
    const ph = matriculas.map(() => "?").join(",");
    const usuarios = await queryMain<Pick<User, "matricula" | "nome">>(
      `SELECT matricula, nome FROM bdcorp.tbusuario
       WHERE matricula IN (${ph})
       GROUP BY matricula, nome ORDER BY nome ASC`,
      matriculas.map((m) => m.usuario_matricula)
    );
    return json(usuarios);
  });
}

export async function POST(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canViewGrupo(user, id))) return forbidden();
    const body = await request.json();
    if (!Array.isArray(body.matriculas)) {
      return json({ erro: "matriculas é obrigatório" }, 400);
    }
    for (const matricula of body.matriculas) {
      await executeMain(
        `INSERT IGNORE INTO tbusuario_grupo (usuario_matricula, grupo_id, created_at, updated_at)
         VALUES (?, ?, NOW(), NOW())`,
        [matricula, id]
      );
    }
    return json(
      { success: true, message: "Usuários atribuídos com sucesso" },
      201
    );
  });
}

export async function DELETE(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canViewGrupo(user, id))) return forbidden();
    const body = await request.json();
    if (!Array.isArray(body.matriculas)) {
      return json({ erro: "matriculas é obrigatório" }, 400);
    }
    const ph = body.matriculas.map(() => "?").join(",");
    await executeMain(
      `DELETE FROM tbusuario_grupo WHERE grupo_id = ? AND usuario_matricula IN (${ph})`,
      [id, ...body.matriculas]
    );
    return json({
      success: true,
      message: "Usuários desatribuídos com sucesso",
    });
  });
}
