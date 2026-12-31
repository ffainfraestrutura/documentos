import { withAuth } from "@/lib/auth/jwt";
import {
  getDocumentosWithCounts,
  getDocumentoIdsForUser,
  mapDocumentoUrls,
  getPreenchimentoStatus,
} from "@/lib/services/documento.service";
import { json } from "@/lib/permissions";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const docIds = await getDocumentoIdsForUser(user.matricula);
    if (docIds.length === 0) return json([]);
    const placeholders = docIds.map(() => "?").join(",");
    const docs = await getDocumentosWithCounts(
      `d.status = 'ATIVO' AND d.id IN (${placeholders})
       AND NOT EXISTS (
         SELECT 1 FROM tbassinatura a
         WHERE a.documento_id = d.id AND a.usuario_matricula = ?
       )`,
      [...docIds, user.matricula]
    );
    const result = mapDocumentoUrls(docs);
    for (const doc of result) {
      Object.assign(
        doc,
        await getPreenchimentoStatus(doc.id, user.matricula, doc.tipo)
      );
    }
    return json(result);
  });
}
