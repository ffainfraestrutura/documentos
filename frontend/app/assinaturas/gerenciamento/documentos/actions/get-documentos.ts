import { fetchDocumentos } from "@/services/server/documentos";

export async function getDocumentos() {
  try {
    const documentos = await fetchDocumentos();

    return {
      documentos,
      error: null,
    };
  } catch (error) {
    return {
      documentos: [],
      error:
        error instanceof Error ? error.message : "Erro ao buscar documentos",
    };
  }
}
