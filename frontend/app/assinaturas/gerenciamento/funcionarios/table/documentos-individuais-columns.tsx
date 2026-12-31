import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";

import { Documento } from "@/types/documento";
import { formatarData } from "@/utils/data";

export function getColumns(
  onDelete: (id: number) => void,
): ColumnDef<Documento>[] {
  return [
    {
      accessorFn: (row) => row.titulo,
      id: "titulo",
      header: "Título",
    },
    {
      accessorFn: (row) => row.grupo.nome,
      id: "grupo",
      header: "Grupo",
    },
    {
      accessorFn: (row) => formatarData(row.created_at),
      id: "data",
      header: "Data Criação",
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
                <Link href={/^https?:\/\//i.test(data.documento ?? "") ? data.documento : `${process.env.NEXT_PUBLIC_FILES_URL ?? "https://files.painel-telecom.com/"}${String(data.documento ?? "").replace(/^\/+/, "")}`}>Visualizar Documento</Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onDelete(data.id)}
                className="text-red-500 focus:text-red-500"
              >
                Inativar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
