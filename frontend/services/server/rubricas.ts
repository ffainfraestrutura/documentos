"use server";

import { ApiClient } from "@/lib/api-client";

const api = new ApiClient();

export async function fetchRubrica() {
  return api.get("/assinatura-documentos/rubricas", {
    cache: "no-store",
  });
}

export async function hasRubrica() {
  return api.get(
    "/assinatura-documentos/rubricas/hasRubrica",
    {
      cache: "no-store",
    }
  );
}

export async function saveRubrica(
  formData: FormData,
  matricula: string
) {
  return api.post(
    `/assinatura-documentos/rubricas/${matricula}`,
    formData,
    {
      cache: "no-store",
    }
  );
}

export async function uploadRubrica(
  matricula: string,
  blob: Blob
) {
  const formData = new FormData();

  formData.append(
    "assinatura",
    blob,
    "assinatura.png"
  );

  return saveRubrica(
    formData,
    matricula
  );
}