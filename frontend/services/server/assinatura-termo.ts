import { AssinaturaTermo } from "@/types/assinatura-termo";
import { ApiClient } from "@/lib/api-client";

const api = new ApiClient();

export async function fetchTermoAtivo(): Promise<AssinaturaTermo> {
  return api.get(`/assinatura-documentos/termos/ativo`, {
    cache: "no-store",
  });
}
