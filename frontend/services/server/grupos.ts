"use server";

import { ApiClient } from "@/lib/api-client";
import type { Grupo, GrupoInput } from "@/types/grupo";

const api = new ApiClient();
const gruposPath = "/assinatura-documentos/grupos";

export async function fetchGrupos(): Promise<Grupo[]> {
  return api.get(gruposPath, { cache: "no-store" });
}

export async function fetchGrupo(id: string): Promise<Grupo> {
  return api.get(`${gruposPath}/${id}`, { cache: "no-store" });
}

export async function createGrupo(grupo: GrupoInput): Promise<Grupo> {
  return api.post(gruposPath, grupo, { cache: "no-store" });
}

export async function deleteGrupo(id: number): Promise<unknown> {
  return api.delete(`${gruposPath}/${id}`, { cache: "no-store" });
}

export async function fetchMeGrupos(): Promise<Grupo[]> {
  return api.get("/assinatura-documentos/me/grupos/", { cache: "no-store" });
}

export async function fetchFuncionariosVinculados(
  id: string | number,
): Promise<unknown> {
  return api.get(`${gruposPath}/${id}/usuarios`, { cache: "no-store" });
}

export async function fetchFuncionariosDisponiveis(
  id: string | number,
): Promise<unknown> {
  return api.get(`${gruposPath}/${id}/usuarios-disponiveis`, {
    cache: "no-store",
  });
}

export async function atribuirUsuarios(
  id: string | number,
  matriculas: string[],
): Promise<unknown> {
  if (matriculas.length === 0) return;

  return api.post(
    `${gruposPath}/${id}/usuarios`,
    JSON.stringify({ matriculas }),
    {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    },
  );
}

export async function desatribuirUsuarios(
  id: string | number,
  matriculas: string[],
): Promise<unknown> {
  if (matriculas.length === 0) return;

  return api.delete(`${gruposPath}/${id}/usuarios`, {
    body: JSON.stringify({ matriculas }),
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
}
