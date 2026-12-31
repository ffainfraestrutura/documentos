"use client";

import { useMemo, useState } from "react";
import { fetchAssinaturas } from "@/services/server/documentos";

type Assinatura = {
  assinado: boolean;
  [key: string]: any;
};

export function useDocumentoAssinaturas(
  documentoId: number,
  assinaturasIniciais: Assinatura[]
) {
  const [assinaturas, setAssinaturas] =
    useState(assinaturasIniciais);

  const assinaturasPendentes =
    useMemo(
      () =>
        assinaturas.filter(
          (a) => !a.assinado
        ),
      [assinaturas]
    );

  const assinaturasRealizadas =
    useMemo(
      () =>
        assinaturas.filter(
          (a) => a.assinado
        ),
      [assinaturas]
    );

  async function reloadAssinaturas() {
    const data =
      await fetchAssinaturas(
        documentoId
      );

    setAssinaturas(data);
  }

  return {
    assinaturas,
    assinaturasPendentes,
    assinaturasRealizadas,
    reloadAssinaturas,
  };
}