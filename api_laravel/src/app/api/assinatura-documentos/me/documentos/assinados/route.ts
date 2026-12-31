import { withAuth } from "@/lib/auth/jwt";
import {
  getDocumentosWithCounts,
  getDocumentoIdsForUser,
} from "@/lib/services/documento.service";
import { json } from "@/lib/permissions";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const docIds = await getDocumentoIdsForUser(user.matricula);
    if (docIds.length === 0) return json([]);
    const placeholders = docIds.map(() => "?").join(",");
    const docs = await getDocumentosWithCounts(
      `d.status = 'ATIVO' AND d.id IN (${placeholders})
       AND EXISTS (
         SELECT 1 FROM tbassinatura a
         WHERE a.documento_id = d.id AND a.usuario_matricula = ?
       )`,
      [...docIds, user.matricula]
    );
    const baseUrl =
      process.env.API_PUBLIC_BASE_URL ??
      "https://documentos.api.painel-telecom.com/public";
    return json(
      docs.map((doc) => ({
        ...doc,
        documento: `${baseUrl}/api/assinatura-documentos/documentos/${doc.id}/assinatura/${user.matricula}`,
      }))
    );
  });
}
