import { withAuth } from "@/lib/auth/jwt";
import { executeMain, queryMain } from "@/lib/db/mysql";
import {
  canCreateDocumento,
  canDeleteDocumento,
  canViewDocumento,
  forbidden,
  json,
  noContent,
  notFound,
} from "@/lib/permissions";
import {
  findDocumentoById,
  getDocumentosWithCounts,
  getGrupoIdsForUser,
  mapDocumentoUrls,
  getFuncionarioNome,
  insertDocumentoCamposFromTemplate,
} from "@/lib/services/documento.service";
import {
  callPythonParseTemplate,
} from "@/lib/services/alterdata.service";
import {
  apiPublicUrl,
  deleteFile,
  readFile,
  saveFile,
} from "@/lib/storage";
import type { Documento } from "@/types";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/inativos")) {
      const grupos = await getGrupoIdsForUser(user.matricula);
      let docs: Documento[];
      if (user.role === "ADMIN") {
        docs = await getDocumentosWithCounts(`d.status = 'INATIVO'`, []);
      } else {
        if (grupos.length === 0) return json([]);
        const ph = grupos.map(() => "?").join(",");
        docs = await getDocumentosWithCounts(
          `d.status = 'INATIVO' AND d.grupo_id IN (${ph})`,
          grupos
        );
      }
      return json(mapDocumentoUrls(docs));
    }

    const grupos = await getGrupoIdsForUser(user.matricula);
    let docs: Documento[];
    if (user.role === "ADMIN") {
      docs = await getDocumentosWithCounts(
        `d.status = 'ATIVO' AND d.tipo_abrangencia = 'geral'`,
        []
      );
    } else {
      if (grupos.length === 0) return json([]);
      const ph = grupos.map(() => "?").join(",");
      docs = await getDocumentosWithCounts(
        `d.status = 'ATIVO' AND d.tipo_abrangencia = 'geral' AND d.grupo_id IN (${ph})`,
        grupos
      );
    }
    return json(mapDocumentoUrls(docs));
  });
}

export async function POST(request: Request) {
  return withAuth(request, async (user) => {
    const formData = await request.formData();
    const titulo = formData.get("titulo") as string;
    const grupo_id = Number(formData.get("grupo_id"));
    const descricao = (formData.get("descricao") as string) || null;
    const documentoFile = formData.get("documento") as File | null;
    const assinatura_rep_legal = Number(formData.get("assinatura_rep_legal") ?? 0);
    const matricula_rep_legal = (formData.get("matricula_rep_legal") as string) || null;

    if (!titulo || !grupo_id || !documentoFile) {
      return json({ erro: "Campos obrigatórios ausentes" }, 400);
    }

    if (!(await canCreateDocumento(user, grupo_id))) return forbidden();

    const ext = documentoFile.name.split(".").pop()?.toLowerCase() ?? "pdf";
    if (!["pdf", "docx"].includes(ext)) {
      return json({ erro: "Formato inválido" }, 400);
    }

    const buffer = Buffer.from(await documentoFile.arrayBuffer());
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    let path: string | null = null;

    try {
      path = await saveFile("documentos", fileName, buffer);

      const result = await executeMain(
        `INSERT INTO tbdocumento
         (titulo, descricao, grupo_id, documento, tipo, created_by, status, assinatura_rep_legal, matricula_rep_legal, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'ATIVO', ?, ?, NOW(), NOW())`,
        [
          titulo,
          descricao,
          grupo_id,
          path,
          ext.toUpperCase(),
          user.matricula,
          assinatura_rep_legal,
          matricula_rep_legal,
        ]
      );

      const documento = await findDocumentoById(result.insertId);

      if (ext === "docx" && documento) {
        const fields = await callPythonParseTemplate(buffer);
        await insertDocumentoCamposFromTemplate(documento.id, fields);
      }

      return json({ success: true, data: documento }, 201);
    } catch (error) {
      if (path) await deleteFile(path);
      return json(
        { error: error instanceof Error ? error.message : "Erro interno" },
        500
      );
    }
  });
}

type RouteParams = { params: Promise<{ documento: string }> };

export async function GET_BY_ID(_request: Request, { params }: RouteParams) {
  return withAuth(_request, async (user) => {
    const { documento: idStr } = await params;
    const documento = await findDocumentoById(Number(idStr));
    if (!documento) return notFound();
    if (!(await canViewDocumento(user, documento))) return forbidden();

    documento.created_by_nome =
      (await getFuncionarioNome(documento.created_by)) ?? undefined;
    documento.documento = apiPublicUrl(documento.documento);
    return json(documento);
  });
}

export async function PATCH_BY_ID(request: Request, { params }: RouteParams) {
  return withAuth(request, async (user) => {
    const { documento: idStr } = await params;
    const documento = await findDocumentoById(Number(idStr));
    if (!documento) return notFound();

    const formData = await request.formData();
    const titulo = (formData.get("titulo") as string) || documento.titulo;
    const grupo_id = Number(formData.get("grupo_id") ?? documento.grupo_id);
    const descricao = (formData.get("descricao") as string) ?? documento.descricao;
    const documentoFile = formData.get("documento") as File | null;

    if (!(await canCreateDocumento(user, grupo_id))) return forbidden();

    if (documentoFile) {
      const ext = documentoFile.name.split(".").pop()?.toLowerCase() ?? "pdf";
      const buffer = Buffer.from(await documentoFile.arrayBuffer());
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const path = await saveFile("documentos", fileName, buffer);

      await executeMain(
        `UPDATE tbdocumento SET status = 'INATIVO', inactivated_at = NOW() WHERE id = ?`,
        [documento.id]
      );

      const result = await executeMain(
        `INSERT INTO tbdocumento
         (titulo, descricao, grupo_id, documento, tipo, created_by, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'ATIVO', NOW(), NOW())`,
        [titulo, descricao, grupo_id, path, ext.toUpperCase(), user.matricula]
      );

      const novo = await findDocumentoById(result.insertId);
      return json({ success: true, data: novo });
    }

    await executeMain(
      `UPDATE tbdocumento SET titulo = ?, descricao = ?, grupo_id = ?, updated_at = NOW() WHERE id = ?`,
      [titulo, descricao, grupo_id, documento.id]
    );
    const updated = await findDocumentoById(documento.id);
    return json({ success: true, data: updated });
  });
}

export async function DELETE_BY_ID(_request: Request, { params }: RouteParams) {
  return withAuth(_request, async (user) => {
    const { documento: idStr } = await params;
    const documento = await findDocumentoById(Number(idStr));
    if (!documento) return notFound();
    if (!(await canDeleteDocumento(user, documento))) return forbidden();

    await executeMain(
      `UPDATE tbdocumento SET status = 'INATIVO', inactivated_at = NOW() WHERE id = ?`,
      [documento.id]
    );
    return noContent();
  });
}

export async function getDocumentoOr404(id: number) {
  const doc = await findDocumentoById(id);
  if (!doc) return null;
  return doc;
}

export async function readDocumentoBuffer(relativePath: string) {
  return readFile(relativePath);
}
