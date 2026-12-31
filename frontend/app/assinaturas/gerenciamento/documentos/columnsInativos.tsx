import { ColumnDef } from "@tanstack/react-table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Documento } from "@/types/documento";
import { formatarData } from "@/utils/data";

export const getColumnsInativos = (
): ColumnDef<Documento, unknown>[] => [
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
            accessorKey: "grupo.nome",
            header: "Grupo",
        },
        {
            accessorKey: "assinaturas_count",
            header: "Assinaturas",
        },
        {
            accessorKey: "usuarios_count",
            header: "Funcionários Vinculados",
        },
        {
            accessorKey: "inactivated_at",
            header: "Inativado Em",
            cell: ({ row }) => formatarData(row.getValue("inactivated_at")),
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
                                <Link href={`/assinaturas/gerenciamento/documentos/${data.id}`}>
                                    Ver
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        }
    ];