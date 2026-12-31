// hooks/use-documentos-page.ts
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Documento } from "@/types/documento";
import { useDocumentos } from "@/hooks/useDocumentos";

export function useDocumentosPage(
  initialDocumentos: Documento[],
  errorFromServer: string | null,
) {
  const [tab, setTab] = useState("tab1");

  const [open, setOpen] = useState(false);

  const [documentoEditando, setDocumentoEditando] = useState<Documento | null>(
    null,
  );

  const [openEdit, setOpenEdit] = useState(false);

  const {
    documentos,
    documentosInativos,
    reload,
    loadInativos,
    loadingHistorico,
    loadingInativos,
  } = useDocumentos(initialDocumentos);

  useEffect(() => {
    if (!errorFromServer) return;

    toast.error(errorFromServer);
  }, [errorFromServer]);

  useEffect(() => {
    if (tab === "tab2" && documentosInativos.length === 0) {
      loadInativos();
    }
  }, [tab]);

  function handleEdit(doc: Documento) {
    setDocumentoEditando(doc);
    setOpenEdit(true);
  }

  async function handleSuccess() {
    await reload();
    setOpen(false);
  }

  return {
    tab,
    setTab,

    open,
    setOpen,

    openEdit,
    setOpenEdit,

    documentoEditando,
    setDocumentoEditando,
    loadingHistorico,

    documentos,
    documentosInativos,
    loadingInativos,

    handleEdit,
    handleSuccess,
  };
}
