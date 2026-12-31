import { withAuth } from "@/lib/auth/jwt";
import { executeMain, queryMain } from "@/lib/db/mysql";
import { forbidden, json } from "@/lib/permissions";
import {
  findDocumentoById,
  getAssinatura,
  getUsuarioDocumento,
  hasAssinatura,
} from "@/lib/services/documento.service";
import { saveFile } from "@/lib/storage";

type RouteParams = { params: Promise<{ documento: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  return withAuth(_request, async () => {
    const { documento: idStr } = await params;
    const documentoId = Number(idStr);
    const baseUrl =
      process.env.API_PUBLIC_BASE_URL ??
      "https://documentos.api.painel-telecom.com/public";

    const usuarios = await queryMain<{
      usuario_matricula: string;
      nome: string;
      ccusto: string | null;
      documento_id: number;
      documento_path: string;
      assinado_em: string | null;
      doc_created_at: string;
    }>(
      `SELECT ud.usuario_matricula, u.nome, f.ccusto, ud.documento_id,
              d.documento as documento_path, a.created_at as assinado_em, d.created_at as doc_created_at
       FROM tbusuario_documento ud
       LEFT JOIN bdcorp.tbusuario u ON u.matricula = ud.usuario_matricula
       LEFT JOIN bdcorp.tbfuncionario f ON f.matricula = ud.usuario_matricula
       LEFT JOIN tbassinatura a ON a.documento_id = ud.documento_id AND a.usuario_matricula = ud.usuario_matricula
       LEFT JOIN tbdocumento d ON d.id = ud.documento_id
       WHERE ud.documento_id = ?`,
      [documentoId]
    );

    return json(
      usuarios.map((u) => ({
        usuario_matricula: u.usuario_matricula,
        nome: u.nome ?? "Anonimo",
        centro_custo: u.ccusto,
        status: u.assinado_em ? "ASSINADO" : "PENDENTE",
        assinado: !!u.assinado_em,
        criado_em: u.doc_created_at,
        assinado_em: u.assinado_em,
        arquivo_assinatura: u.assinado_em
          ? `${baseUrl}/api/assinatura-documentos/documentos/${u.documento_id}/pdf/${u.usuario_matricula}`
          : null,
        documento: u.documento_path,
      }))
    );
  });
}

export async function POST(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { documento: idStr } = await params;
    const documentoId = Number(idStr);
    const documento = await findDocumentoById(documentoId);
    if (!documento) return json({ erro: "Documento não encontrado" }, 404);

    const formData = await request.formData();
    const imagem = formData.get("imagem_assinatura") as File | null;
    if (!imagem) return json({ erro: "imagem_assinatura é obrigatório" }, 400);

    const buffer = Buffer.from(await imagem.arrayBuffer());
    const ext = imagem.name.split(".").pop()?.toLowerCase() ?? "png";
    const fileName = `${Date.now()}_${user.matricula}.${ext}`;
    const path = await saveFile("imagem_assinatura", fileName, buffer);

    const result = await executeMain(
      `INSERT INTO tbassinatura (usuario_matricula, documento_id, imagem_assinatura, created_at, updated_at)
       VALUES (?, ?, ?, NOW(), NOW())`,
      [user.matricula, documentoId, path]
    );

    const assinatura = await getAssinatura(documentoId, user.matricula);
    return json({ success: true, data: assinatura }, 201);
  });
}
