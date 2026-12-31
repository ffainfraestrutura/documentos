import type { User } from "@/types";
import { queryMainOne } from "@/lib/db/mysql";

export function isAdminGlobal(_user: User): boolean {
  return true;
}

export async function isAdminGrupo(
  user: User,
  grupoId: number
): Promise<boolean> {
  const row = await queryMainOne(
    `SELECT 1 FROM tbusuario_grupo
     WHERE grupo_id = ? AND usuario_matricula = ? AND role = 'ADMIN' LIMIT 1`,
    [grupoId, user.matricula]
  );
  return !!row;
}

export async function pertenceAoGrupo(
  user: User,
  grupoId: number
): Promise<boolean> {
  const row = await queryMainOne(
    `SELECT 1 FROM tbusuario_grupo
     WHERE grupo_id = ? AND usuario_matricula = ? LIMIT 1`,
    [grupoId, user.matricula]
  );
  return !!row;
}

export async function participaDoDocumento(
  user: User,
  documentoId: number
): Promise<boolean> {
  const row = await queryMainOne(
    `SELECT 1 FROM tbusuario_documento
     WHERE documento_id = ? AND usuario_matricula = ? LIMIT 1`,
    [documentoId, user.matricula]
  );
  return !!row;
}

export async function canViewDocumento(
  user: User,
  documento: { id: number; grupo_id: number }
): Promise<boolean> {
  return (
    isAdminGlobal(user) ||
    (await pertenceAoGrupo(user, documento.grupo_id)) ||
    (await participaDoDocumento(user, documento.id))
  );
}

export async function canCreateDocumento(
  user: User,
  grupoId: number
): Promise<boolean> {
  return isAdminGlobal(user) || (await pertenceAoGrupo(user, grupoId));
}

export async function canDeleteDocumento(
  user: User,
  documento: { grupo_id: number }
): Promise<boolean> {
  return (
    isAdminGlobal(user) || (await isAdminGrupo(user, documento.grupo_id))
  );
}

export async function canManageGrupo(
  user: User,
  grupoId: number
): Promise<boolean> {
  return isAdminGlobal(user) || (await isAdminGrupo(user, grupoId));
}

export async function canViewGrupo(
  user: User,
  grupoId: number
): Promise<boolean> {
  return isAdminGlobal(user) || (await pertenceAoGrupo(user, grupoId));
}

export function forbidden(message = "Acesso negado"): Response {
  return Response.json({ erro: message }, { status: 403 });
}

export function notFound(message = "Não encontrado"): Response {
  return Response.json({ erro: message }, { status: 404 });
}

export function badRequest(message: string): Response {
  return Response.json({ erro: message }, { status: 400 });
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}
