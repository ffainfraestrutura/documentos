import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Clock3 } from "lucide-react";

import { RelatorioAssinatura } from "@/types/relatorio-assinatura";
import { cn } from "@/lib/utils";

function formatDate(date: string | null) {
  if (!date) return "-";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
}

export const columns: ColumnDef<RelatorioAssinatura>[] = [
  {
    accessorKey: "nome",
    header: "Funcionário",
    cell: ({ row }) => (
      <div className="min-w-[200px]">
        <div className="font-medium">
          {row.original.nome}
        </div>

        <div className="text-xs text-muted-foreground">
          Matrícula: {row.original.matricula}
        </div>
      </div>
    ),
  },

  {
    accessorKey: "centro_custo",
    header: "Centro de Custo",
  },

  {
    accessorKey: "documento",
    header: "Documento",
    cell: ({ row }) => (
      <div
        className="max-w-[350px] truncate font-medium"
        title={row.original.documento}
      >
        {row.original.documento}
      </div>
    ),
  },

  {
    accessorKey: "associado_em",
    header: "Associado em",
    cell: ({ row }) =>
      formatDate(row.original.associado_em),
  },

  {
    accessorKey: "assinado_em",
    header: "Assinado em",
    cell: ({ row }) =>
      formatDate(row.original.assinado_em),
  },

  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const assinado =
        row.original.assinatura_id !== null;

      return (
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
            assinado
              ? "bg-green-50 text-green-700"
              : "bg-orange-50 text-orange-700"
          )}
        >
          {assinado ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Clock3 className="h-3.5 w-3.5" />
          )}

          {assinado ? "Assinado" : "Não assinado"}
        </span>
      );
    },
  },
];