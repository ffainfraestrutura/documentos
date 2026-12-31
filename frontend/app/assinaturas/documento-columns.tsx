// columns.ts
import { ColumnDef } from "@tanstack/react-table";
import { Documento } from "@/types/documento";
import { DocumentoActions } from "./documento-column-actions";

export const columns: ColumnDef<Documento>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "titulo",
    header: "Título",
  },
  {
    accessorKey: "descricao",
    header: "Descrição",
  },
  {
    id: "acoes",
    header: "Ações",
    cell: ({ row }) => (
      <DocumentoActions documento={row.original} />
    ),
  },
];