import type { Documento, Funcionario, User } from "@/types";
import {
  queryMain,
  queryMainOne,
  executeMain,
} from "@/lib/db/mysql";
import { queryMysql2One } from "@/lib/db/mysql";
import { apiPublicUrl } from "@/lib/storage";

export async function findDocumentoById(id: number): Promise<Documento | null> {
  return queryMainOne<Documento>(
    "SELECT * FROM tbdocumento WHERE id = ? LIMIT 1",
    [id]
  );
}

export async function findGrupoById(id: number) {
  return queryMainOne("SELECT * FROM tbgrupo WHERE id = ? LIMIT 1", [id]);
}

export async function getGrupoIdsForUser(matricula: string): Promise<number[]> {
  const rows = await queryMain<{ grupo_id: number }>(
    "SELECT grupo_id FROM tbusuario_grupo WHERE usuario_matricula = ?",
    [matricula]
  );
  return rows.map((r) => r.grupo_id);
}

export async function getDocumentoIdsForUser(matricula: string): Promise<number[]> {
  const rows = await queryMain<{ documento_id: number }>(
    "SELECT documento_id FROM tbusuario_documento WHERE usuario_matricula = ?",
    [matricula]
  );
  return rows.map((r) => r.documento_id);
}

export async function userInGroup(matricula: string): Promise<boolean> {
  const row = await queryMainOne(
    "SELECT 1 FROM tbusuario_grupo WHERE usuario_matricula = ? LIMIT 1",
    [matricula]
  );
  return !!row;
}

export function mapDocumentoUrls<T extends { documento: string }>(
  docs: T[],
  transform?: (doc: T) => T
): T[] {
  return docs.map((doc) => {
    const mapped = { ...doc, documento: apiPublicUrl(doc.documento) };
    return transform ? transform(mapped) : mapped;
  });
}

export async function getDocumentosWithCounts(
  where: string,
  params: unknown[]
): Promise<Documento[]> {
  const sql = `
    SELECT d.*,
      (SELECT COUNT(*) FROM tbassinatura a WHERE a.documento_id = d.id) as assinaturas_count,
      (SELECT COUNT(*) FROM tbusuario_documento ud WHERE ud.documento_id = d.id) as usuarios_count
    FROM tbdocumento d
    WHERE ${where}
  `;
  return queryMain<Documento>(sql, params);
}

export async function getUsuarioDocumento(
  documentoId: number,
  matricula: string
) {
  return queryMainOne(
    `SELECT * FROM tbusuario_documento
     WHERE documento_id = ? AND usuario_matricula = ? LIMIT 1`,
    [documentoId, matricula]
  );
}

export async function hasAssinatura(
  documentoId: number,
  matricula: string
): Promise<boolean> {
  const row = await queryMainOne(
    `SELECT 1 FROM tbassinatura
     WHERE documento_id = ? AND usuario_matricula = ? LIMIT 1`,
    [documentoId, matricula]
  );
  return !!row;
}

export async function getAssinatura(
  documentoId: number,
  matricula: string
) {
  return queryMainOne(
    `SELECT * FROM tbassinatura
     WHERE documento_id = ? AND usuario_matricula = ? LIMIT 1`,
    [documentoId, matricula]
  );
}

export async function getFuncionarioNome(matricula: string): Promise<string | null> {
  const f = await queryMysql2One<{ nome: string }>(
    "SELECT nome FROM bdcorp.tbfuncionario WHERE matricula = ? LIMIT 1",
    [matricula]
  );
  return f?.nome ?? null;
}

export async function insertDocumentoCamposFromTemplate(
  documentoId: number,
  fields: Array<{
    name: string;
    type: string;
    label: string;
    obrigatorio: boolean;
    preenchimento: string;
    columns: unknown;
    options?: Array<{ value: string; label: string }>;
  }>
): Promise<void> {
  for (let index = 0; index < fields.length; index++) {
    const field = fields[index];
    const result = await executeMain(
      `INSERT INTO tbdocumento_campo
       (documento_id, nome, tipo, label, obrigatorio, ordem, preenchimento, colunas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        documentoId,
        field.name,
        field.type,
        field.label,
        field.obrigatorio ? 1 : 0,
        index,
        field.preenchimento,
        JSON.stringify(field.columns),
      ]
    );
    const campoId = result.insertId;
    if (field.options?.length) {
      for (const opt of field.options) {
        await executeMain(
          `INSERT INTO tbdocumento_campo_opcao (campo_id, valor, label) VALUES (?, ?, ?)`,
          [campoId, opt.value, opt.label]
        );
      }
    }
  }
}

export function buildUserResponse(user: User, inGroup: boolean) {
  return {
    matricula: user.matricula,
    nome: user.nome,
    role: user.role,
    inGroup: inGroup ? 1 : 0,
  };
}

export async function getPreenchimentoStatus(
  documentoId: number,
  matricula: string,
  tipo: string
): Promise<{ preencher: boolean; preenchido: boolean }> {
  if (tipo !== "DOCX") {
    return { preencher: false, preenchido: false };
  }

  const totalCampos = await queryMainOne<{ count: number }>(
    `SELECT COUNT(*) as count FROM tbdocumento_campo
     WHERE documento_id = ? AND preenchimento = 'MANUAL'`,
    [documentoId]
  );

  if (!totalCampos || totalCampos.count === 0) {
    return { preencher: false, preenchido: true };
  }

  const totalRespostas = await queryMainOne<{ count: number }>(
    `SELECT COUNT(*) as count FROM tbdocumento_resposta_item ri
     JOIN tbusuario_documento ud ON ud.id = ri.usuario_documento_id
     JOIN tbdocumento_campo dc ON dc.id = ri.campo_id
     WHERE ud.usuario_matricula = ? AND dc.documento_id = ? AND dc.preenchimento = 'MANUAL'`,
    [matricula, documentoId]
  );

  return {
    preencher: true,
    preenchido: totalCampos.count === (totalRespostas?.count ?? 0),
  };
}
