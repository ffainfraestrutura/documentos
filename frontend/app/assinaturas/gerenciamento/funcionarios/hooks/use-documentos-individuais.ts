import { useEffect, useState } from "react";
import { toast } from "sonner";

import { fetchDocumentosIndividuais } from "@/services/server/funcionarios";
import { deleteDocumento } from "@/services/server/documentos";
import { Documento } from "@/types/documento";

export function useDocumentosIndividuais(matricula: string) {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const reload = async () => {
    try {
      setIsLoading(true);

      const response = await fetchDocumentosIndividuais(matricula);
      setDocumentos(response);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao carregar documentos";

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [matricula]);

  async function handleSuccess() {
    await reload();
    setOpen(false);
  }

  async function handleDelete(id: number) {
    try {
      await deleteDocumento(id);

      await reload();

      toast.success("Documento inativado com sucesso");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao inativar documento";

      toast.error(message);
    }
  }

  return {
    documentos,
    isLoading,

    open,
    setOpen,

    reload,

    handleSuccess,
    handleDelete,
  };
}
