import { withAuth } from "@/lib/auth/jwt";
import {
  getDocumentosWithCounts,
  getGrupoIdsForUser,
} from "@/lib/services/documento.service";
import { json } from "@/lib/permissions";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const grupos = await getGrupoIdsForUser(user.matricula);
    if (grupos.length === 0) return json([]);
    const placeholders = grupos.map(() => "?").join(",");
    const docs = await getDocumentosWithCounts(
      `d.status = 'ATIVO' AND d.grupo_id IN (${placeholders})`,
      grupos
    );
    return json(docs);
  });
}
