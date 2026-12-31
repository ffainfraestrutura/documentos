import Link from "next/link";
import { MoreHorizontal } from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import { Documento } from "@/types/documento";

interface DocumentoActionsProps {
    documento: Documento;
}

export function DocumentoActions({
    documento,
}: DocumentoActionsProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                    <Link
                        href={`/assinaturas/gerenciamento/documentos/${documento.id}`}
                    >
                        Ver
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}