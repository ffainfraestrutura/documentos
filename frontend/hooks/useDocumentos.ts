import { useState } from "react";
import {
  fetchDocumentos,
  fetchDocumentosAssinados,
  fetchDocumentosInativos,
} from "@/services/server/documentos";

type Documento = {
  id: number;
  titulo: string;
  descricao: string | null;
  grupo_id: number;
  documento: string;
  status: "ATIVO" | "INATIVO";
  created_at: string;
  updated_at: string;
  created_by: string;
  assinaturas_count: number;
  usuarios_count: number;
  grupo: {
    id: number;
    nome: string;
    status: "ATIVO" | "INATIVO";
    created_at: string;
    updated_at: string;
  };
};

export function useDocumentos(initialDocumentos: Documento[]) {
  const [documentos, setDocumentos] = useState(initialDocumentos);

  const [historico, setHistorico] = useState<any[]>([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);

  const [hasLoadedHistorico, setHasLoadedHistorico] = useState(false);

  const [documentosInativos, setDocumentosInativos] = useState<any[]>([]);
  const [loadingInativos, setLoadingInativos] = useState(false);

  const loadInativos = async () => {
    if (loadingInativos) return;

    try {
      setLoadingInativos(true);

      const novos = await fetchDocumentosInativos();

      setDocumentosInativos(novos);
    } finally {
      setLoadingInativos(false);
    }
  };

  const reload = async () => {
    const novos = await fetchDocumentos();
    setDocumentos(novos);
  };

  const loadHistorico = async () => {
    if (hasLoadedHistorico) return;

    try {
      setLoadingHistorico(true);

      const res = await fetchDocumentosAssinados();

      setHistorico(res);
      setHasLoadedHistorico(true);
    } finally {
      setLoadingHistorico(false);
    }
  };

  return {
    documentos,
    reload,

    historico,
    loadHistorico,
    loadingHistorico,
    hasLoadedHistorico,

    documentosInativos,
    loadInativos,
    loadingInativos,
  };
}
