import { ColumnDef } from "@tanstack/react-table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { deleteDocumento } from "@/services/server/documentos";
import { Documento } from "../../../../types/documento";

export const getColumns = (
    onDeleteSuccess: () => void,
    onDeleteError: (errorMessage: any) => void,
    onClickEdit: (doc: Documento) => void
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
            id: "acoes",
            header: "Ações",
            cell: ({ row }) => {
                const data = row.original;

                const handleDelete = async () => {
                    try {
                        await deleteDocumento(data.id);
                        onDeleteSuccess(); // atualiza a tabela
                    } catch (error) {

                        const errorMessage = error instanceof Error ? error.message : String(error) || "Erro ao deletar documento";

                        onDeleteError(errorMessage);

                    }
                };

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
                                    Gerenciar Assinaturas
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onClickEdit(data)}>
                                Editar Documento
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={handleDelete}
                                className="text-red-500 focus:text-red-500"
                            >
                                Inativar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        }
    ];