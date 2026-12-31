import DocumentosClient from "../documentos-client";
import { getDocumentos } from "../actions/get-documentos";

export async function DocumentosContainer() {
  const result = await getDocumentos();

  return (
    <DocumentosClient
      documentos={result.documentos}
      errorFromServer={result.error}
    />
  );
}
