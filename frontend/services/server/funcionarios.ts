"use server";

import { ApiClient } from "@/lib/api-client";

const api = new ApiClient();

export async function fetchFuncionarios() {
  return api.get("/assinatura-documentos/funcionarios", {
    cache: "no-store",
  });
}

export async function fetchFuncionario(matricula: string) {
  return api.get(`/assinatura-documentos/funcionarios/${matricula}`, {
    cache: "no-store",
  });
}

export async function fetchDocumentosVinculados(matricula: string) {
  return api.get(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/associados`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchDocumentosDisponiveis(matricula: string) {
  return api.get(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/disponiveis`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchDocumentosIndividuais(matricula: string) {
  return api.get(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/individual`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchDocumentosAssinados(matricula: string) {
  return api.get(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/assinados`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchDocumentosPendentes(matricula: string) {
  return api.get(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/pendentes`,
    {
      cache: "no-store",
    },
  );
}

export async function atribuirDocumentos(matricula: string, ids: number[]) {
  if (!ids.length) {
    return;
  }

  return api.post(
    `/assinatura-documentos/funcionarios/${matricula}/documentos`,
    JSON.stringify({
      documentos: ids,
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );
}

export async function desatribuirDocumentos(matricula: string, ids: number[]) {
  if (!ids.length) {
    return;
  }

  return api.delete(
    `/assinatura-documentos/funcionarios/${matricula}/documentos`,
    {
      body: JSON.stringify({
        documentos: ids,
      }),
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );
}

export async function deleteAssinatura(
  matricula: string,
  id: number,
  payload: {
    motivo?: string;
    observacao?: string;
  },
) {
  return api.delete(
    `/assinatura-documentos/funcionarios/${matricula}/assinaturas/${id}`,
    {
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );
}
