import RelatorioAssinaturasClient from "./relatorio-assinaturas-client";
import { fetchAllAssinaturasPendentes } from "@/services/server/documentos";

export default async function RelatorioAssinaturasPage() {

  const response = await fetchAllAssinaturasPendentes();

  return (
    <RelatorioAssinaturasClient
      documentos={response}
    />
  );
}
