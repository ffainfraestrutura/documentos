"use client";

import Link from "next/link";

import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { AssinaturaRealizada } from "../hooks/use-assinaturas-realizadas";

interface AssinaturaActionsProps {
  assinatura: AssinaturaRealizada;
  onDelete: (id: number) => void;
}

export function AssinaturaActions({
  assinatura,
  onDelete,
}: AssinaturaActionsProps) {
  const url = assinatura.arquivo_assinatura;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {url && (
          <DropdownMenuItem asChild>
            <Link href={url} target="_blank">
              Visualizar assinatura
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          className="text-red-500 focus:text-red-500"
          onClick={() => onDelete(assinatura.assinatura.id)}
        >
          Inativar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
