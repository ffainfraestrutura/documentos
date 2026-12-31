import { withAuth } from "@/lib/auth/jwt";
import { executeMain, queryMain } from "@/lib/db/mysql";
import {
  canManageGrupo,
  canViewGrupo,
  forbidden,
  isAdminGlobal,
  json,
  noContent,
  notFound,
} from "@/lib/permissions";
import type { Grupo } from "@/types";

type RouteParams = { params: Promise<{ grupo: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  return withAuth(_request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    const grupos = await queryMain<Grupo>(
      "SELECT * FROM tbgrupo WHERE id = ? LIMIT 1",
      [id]
    );
    if (!grupos[0]) return notFound();
    if (!(await canViewGrupo(user, id))) return forbidden();
    return json(grupos[0]);
  });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canManageGrupo(user, id))) return forbidden();
    const body = await request.json();
    const fields: string[] = [];
    const values: unknown[] = [];
    if (body.nome !== undefined) {
      fields.push("nome = ?");
      values.push(body.nome);
    }
    if (body.status !== undefined) {
      fields.push("status = ?");
      values.push(body.status);
    }
    if (fields.length === 0) return json({ erro: "Nada para atualizar" }, 400);
    values.push(id);
    await executeMain(
      `UPDATE tbgrupo SET ${fields.join(", ")}, updated_at = NOW() WHERE id = ?`,
      values
    );
    const updated = await queryMain<Grupo>(
      "SELECT * FROM tbgrupo WHERE id = ?",
      [id]
    );
    return json({ message: "Grupo atualizado com sucesso", data: updated[0] });
  });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  return withAuth(_request, async (user) => {
    if (!isAdminGlobal(user)) return forbidden();
    const { grupo: idStr } = await params;
    await executeMain(
      "UPDATE tbgrupo SET status = 'INATIVO', updated_at = NOW() WHERE id = ?",
      [Number(idStr)]
    );
    return noContent();
  });
}
