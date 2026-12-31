"use client";

import TransferAssignment from "@/components/transfer-assignment";

import {
  atribuirDocumentos,
  desatribuirDocumentos,
  fetchDocumentosVinculados,
} from "@/services/server/funcionarios";

import { fetchDocumentos } from "@/services/server/documentos";

type Props = {
  matricula: string;
};

export default function AtribuirDocumentos({
  matricula,
}: Props) {
  return (
    <TransferAssignment
      leftTitle="Documentos Disponíveis"
      rightTitle="Documentos Vinculados"
      loadingText="Carregando documentos..."
      loadData={async () => {
        const [disponiveis, vinculados] =
          await Promise.all([
            fetchDocumentos(),
            fetchDocumentosVinculados(
              matricula
            ),
          ]);

        const idsVinculados = new Set(
          vinculados.map(
            (v: any) => v.documento.id
          )
        );

        const documentosFiltrados =
          disponiveis.filter(
            (doc: any) =>
              doc.status !== "Inativo" &&
              !idsVinculados.has(doc.id)
          );

        return {
          left: documentosFiltrados.map(
            (doc: any) => ({
              id: doc.id,
              label: `${doc.titulo} - ${doc.grupo.nome}`,
            })
          ),

          right: vinculados.map(
            (v: any) => ({
              id: v.documento.id,
              label: `${v.documento.titulo} - ${v.documento.grupo.nome}`,
            })
          ),
        };
      }}
      onSave={async (
        atribuidos,
        desatribuidos
      ) => {
        if (atribuidos.length > 0) {
          await atribuirDocumentos(
            matricula,
            atribuidos as number[]
          );
        }

        if (desatribuidos.length > 0) {
          await desatribuirDocumentos(
            matricula,
            desatribuidos as number[]
          );
        }
      }}
    />
  );
}