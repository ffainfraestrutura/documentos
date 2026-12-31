import { AssinaturaTermo } from "@/types/assinatura-termo";

const API_URL =
  "https://documentos.api.painel-telecom.com/public/api/assinatura-documentos/termos/ativo";

export async function fetchTermoAtivo(): Promise<AssinaturaTermo> {
  const response = await fetch(API_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Não foi possível carregar o termo.");
  }

  return response.json();
}
