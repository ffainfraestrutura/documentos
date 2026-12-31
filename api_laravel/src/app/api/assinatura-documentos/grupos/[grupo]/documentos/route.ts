import { withAuth } from "@/lib/auth/jwt";
import { queryMain } from "@/lib/db/mysql";
import { canViewGrupo, forbidden, json, notFound } from "@/lib/permissions";
import type { Documento } from "@/types";

type RouteParams = { params: Promise<{ grupo: string }> };

export async function GET(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { grupo: idStr } = await params;
    const id = Number(idStr);
    if (!(await canViewGrupo(user, id))) return forbidden();
    const grupo = await queryMain(
      "SELECT 1 FROM tbgrupo WHERE id = ? LIMIT 1",
      [id]
    );
    if (!grupo[0]) return notFound();
    const documentos = await queryMain<Documento>(
      "SELECT * FROM tbdocumento WHERE grupo_id = ?",
      [id]
    );
    return json(documentos);
  });
}
