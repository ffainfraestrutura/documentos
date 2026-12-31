"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  deleteAssinatura,
  fetchDocumentosAssinados,
} from "@/services/server/funcionarios";

import { exportarAssinaturasExcel } from "../utils/export-assinaturas-excel";

export type AssinaturaRealizada = {
  id: number;
  created_at: string;
  documento: {
    titulo: string;
    grupo: {
      nome: string;
    };
  };
  assinatura: {
    created_at: string;
    id: number;
  };
  arquivo_assinatura: string;
};

export function useAssinaturasRealizadas(matricula: string) {
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [documentos, setDocumentos] = useState<AssinaturaRealizada[]>([]);

  const reload = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetchDocumentosAssinados(matricula);
      setDocumentos(response);
    } catch (error) {
      console.error(error);

      toast.error("Erro ao carregar documentos.");
    } finally {
      setLoading(false);
    }
  }, [matricula]);

  useEffect(() => {
    reload();
  }, [reload]);

  const abrirDialog = useCallback((id: number) => {
    setSelectedId(id);
    setDialogOpen(true);
  }, []);

  const fecharDialog = useCallback((open = false) => {
    setDialogOpen(open);

    if (!open) {
      setSelectedId(null);
    }
  }, []);

  const confirmarDelete = useCallback(
    async (motivo: string, observacao: string) => {
      if (!selectedId) return;

      try {
        setDeleting(true);

        await deleteAssinatura(matricula, selectedId, {
          motivo,
          observacao,
        });

        toast.success("Assinatura inativada com sucesso.");

        fecharDialog();

        await reload();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Erro ao inativar documento.";

        toast.error(message);
      } finally {
        setDeleting(false);
      }
    },
    [selectedId, matricula, reload, fecharDialog],
  );

  const exportar = useCallback(() => {
    exportarAssinaturasExcel(documentos);
  }, [documentos]);

  return {
    documentos,

    loading,
    deleting,

    dialogOpen,

    reload,

    exportar,

    abrirDialog,
    fecharDialog,
    confirmarDelete,
  };
}
