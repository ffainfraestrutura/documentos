"use server";

import { ApiClient } from "@/lib/api-client";
import { AssinarDocumentoInput } from "@/types/assinatura";

const api = new ApiClient();
const DOCUMENTO_PUBLIC_URL = process.env.NEXT_PUBLIC_DOCUMENTO_URL;

export async function fetchDocumentos() {
  return api.get(`/assinatura-documentos/documentos`, {
    cache: "no-store",
  });
}

export async function fetchAllAssinaturasPendentes() {
  return api.get(`/assinatura-documentos/documentos/nao-assinados`, {
    cache: "no-store",
  });
}

export async function fetchAllAssinaturasRealizadas() {
  return api.get(`/assinatura-documentos/documentos/assinados`, {
    cache: "no-store",
  });
}

export async function fetchDocumentosInativos() {
  return api.get(`/assinatura-documentos/documentos/inativos`, {
    cache: "no-store",
  });
}

export async function fetchDocumento(id: string) {
  return api.get(`/assinatura-documentos/documentos/${id}`, {
    cache: "no-store",
  });
}

export async function createDocumento(documento: FormData) {
  return api.post(`/assinatura-documentos/documentos`, documento, {
    next: { revalidate: 30 },
  });
}

export async function createDocumentoIndividual(
  documento: FormData,
  matricula: string,
) {
  return api.post(
    `/assinatura-documentos/funcionarios/${matricula}/documentos/individual`,
    documento,
    {
      next: { revalidate: 30 },
    },
  );
}

export async function updateDocumento(id: number, documento: FormData) {
  documento.append("_method", "PATCH");

  return api.post(`/assinatura-documentos/documentos/${id}`, documento, {
    next: { revalidate: 30 },
  });
}

export async function deleteDocumento(id: number) {
  await api.delete(`/assinatura-documentos/documentos/${id}`, {
    next: { revalidate: 30 },
  });
}

export async function fetchAssinaturas(id: number) {
  return api.get(`/assinatura-documentos/documentos/${id}/assinaturas`, {
    cache: "no-store",
  });
}

export async function atribuirUsuarios(
    id: number, 
    matriculas: string[], 
    campos?: Record<string, any>
) {
    if (!matriculas.length) {
        return;
    }

    return api.post(
        `/assinatura-documentos/documentos/${id}/usuarios`,
        JSON.stringify({
            matriculas,
            campos: campos ?? {},
        }),
        {
            headers: {
                "Content-Type": "application/json",
            },
        }
    );
}

export async function desatribuirUsuarios(id: number, matriculas: string[]) {
  if (!matriculas.length) {
    return;
  }

  return api.delete(`/assinatura-documentos/documentos/${id}/usuarios`, {
    body: JSON.stringify({
      matriculas,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function assinarDocumento({
  documentoId,
  photoFile, // Mudar para receber o File diretamente
  confirmationPassword,
  latitude,
  longitude,
  deviceInfo,
}: AssinarDocumentoInput) {
  const formData = new FormData();

  // Adicionar o arquivo diretamente
  formData.append("imagem_assinatura", photoFile);
  formData.append("latitude", latitude.toString());
  formData.append("longitude", longitude.toString());
  formData.append("confirmationPassword", confirmationPassword);
  formData.append("userAgent", deviceInfo.userAgent);
  formData.append("language", deviceInfo.language);
  formData.append("timezone", deviceInfo.timezone);
  formData.append("screenWidth", deviceInfo.screenWidth.toString());
  formData.append("screenHeight", deviceInfo.screenHeight.toString());
  formData.append("browser", JSON.stringify(deviceInfo.browser));
  formData.append("os", JSON.stringify(deviceInfo.os));
  formData.append("device", JSON.stringify(deviceInfo.device));

  return api.post(
    `/assinatura-documentos/documentos/${documentoId}/assinaturas`,
    formData,
  );
}

export async function fetchFuncionariosVinculados(id: string) {
  return api.get(`/assinatura-documentos/documentos/${id}/usuarios`, {
    cache: "no-store",
  });
}

export async function fetchFuncionariosDisponiveis(id: string) {
  return api.get(
    `/assinatura-documentos/documentos/${id}/usuarios-disponiveis`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchDocumentosPendentes() {
  return api.get(`/assinatura-documentos/me/documentos/pendentes`, {
    cache: "no-store",
  });
}

export async function fetchDocumentosAssinados() {
  return api.get(`/assinatura-documentos/me/documentos/assinados`, {
    cache: "no-store",
  });
}

export async function fetchFormulario(id: number, matricula: string) {
  return api.get(
    `/assinatura-documentos/documentos/${id}/formulario/${matricula}`,
    {
      cache: "no-store",
    },
  );
}

export async function fetchCentrosCusto() {
  const response = await api.get(`/assinatura-documentos/centros-custo`, {
    cache: "no-store",
  });
  return response;
}