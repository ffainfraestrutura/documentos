import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Funcionario } from "@/types/funcionario";
import toCapitalCase from "@/utils/toCapitalCase";
import { cn } from "@/lib/utils";
const statusStyles = {
  Ativo: {
    dot: "bg-green-500",
    text: "text-green-700",
    bg: "bg-green-50",
  },
  Inativo: {
    dot: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
  },
  Desligado: {
    dot: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
  },
  Afastado: {
    dot: "bg-orange-500",
    text: "text-orange-700",
    bg: "bg-orange-50",
  },
  Ferias: {
    dot: "bg-orange-500",
    text: "text-orange-700",
    bg: "bg-orange-50",
  },
} as const;
export const getColumns = (): ColumnDef<Funcionario, unknown>[] => [
  {
    accessorKey: "idtbfuncionario",
    header: "ID",
  },
  {
    accessorKey: "nome",
    header: "Nome",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = toCapitalCase(
        row.original.status,
      ) as keyof typeof statusStyles;

      const style = statusStyles[status] ?? {
        dot: "bg-gray-400",
        text: "text-gray-700",
        bg: "bg-gray-100",
      };

      return (
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
            style.bg,
            style.text,
          )}
        >
          <span className={cn("h-2.5 w-2.5 rounded-full", style.dot)} />
          {status}
        </span>
      );
    },
  },
  {
    accessorKey: "matricula",
    header: "Matrícula",
  },
  {
    accessorKey: "ccusto",
    header: "Centro de Custo",
  },
  {
    id: "acoes",
    header: "Ações",
    cell: ({ row }) => {
      const data = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link
                href={`/assinaturas/gerenciamento/funcionarios/${data.matricula}`}
              >
                Gerenciar Funcionário
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
