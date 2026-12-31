import { fetchAllAssinaturasRealizadas } from "@/services/server/documentos";
import { RelatorioAssinatura } from "@/types/relatorio-assinatura";

export async function buscarRelatorioAssinaturas(
): Promise<RelatorioAssinatura[]> {
    const response = await fetchAllAssinaturasRealizadas();

    return response;
}