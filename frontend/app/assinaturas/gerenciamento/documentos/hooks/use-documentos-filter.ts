import { useMemo } from "react";
import { Documento } from "@/types/documento";

export function useDocumentosFilter(
  documentos: Documento[],
  search: string
) {
  return useMemo(() => {
    if (!search) return documentos;

    const term = search.toLowerCase();

    return documentos.filter((doc) =>
      doc.titulo.toLowerCase().includes(term) ||
      doc.descricao?.toLowerCase().includes(term)
    );

  }, [documentos, search]);
}