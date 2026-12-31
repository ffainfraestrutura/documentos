"use client";

import { ColumnDef } from "@tanstack/react-table";

import { formatarData } from "@/utils/data";

import { AssinaturaRealizada } from "../hooks/use-assinaturas-realizadas";

import { AssinaturaActions } from "../components/assinatura-actions";

interface CreateAssinaturaColumnsProps {
  onDelete: (id: number) => void;
}

export function createAssinaturaColumns({
  onDelete,
}: CreateAssinaturaColumnsProps): ColumnDef<AssinaturaRealizada>[] {
  return [
    {
      accessorFn: (row) => row.documento.titulo,
      id: "titulo",
      header: "Título",
    },
    {
      accessorFn: (row) => row.documento.grupo.nome,
      id: "grupo",
      header: "Grupo",
    },
    {
      accessorFn: (row) => formatarData(row.created_at),
      id: "data_associacao",
      header: "Data Associação",
    },
    {
      accessorFn: (row) => formatarData(row.assinatura.created_at),
      id: "data_assinatura",
      header: "Data Assinatura",
    },
    {
      id: "acoes",
      header: "Ações",
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <AssinaturaActions assinatura={row.original} onDelete={onDelete} />
      ),
    },
  ];
}
