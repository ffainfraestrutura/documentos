import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";

import { Registro } from "@/services/client/rubricas-filter";

export function createRubricasColumns(
  onVerAssinatura: (matricula: string) => void,
): ColumnDef<Registro>[] {
  return [
    {
      accessorKey: "matricula",
      header: "Matrícula",
    },
    {
      accessorKey: "nome",
      header: "Nome",
    },
    {
      accessorKey: "ccusto",
      header: "C. Custo",
    },
    {
      accessorKey: "assinado",
      header: "Assinado",
      cell: ({ getValue }) => (getValue() ? "Sim" : "Não Assinado"),
    },
    {
      accessorKey: "checked",
      header: "Checado",
      cell: ({ getValue }) => (getValue() ? "Sim" : "Não Checado"),
    },
    {
      accessorKey: "checked_by",
      header: "Checado por",
    },
    {
      id: "acoes",
      header: "Ações",
      cell: ({ row }) => (
        <Button
          variant="link"
          onClick={() => onVerAssinatura(row.original.matricula)}
        >
          Ver Assinatura
        </Button>
      ),
    },
  ];
}
