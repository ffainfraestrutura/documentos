"use client";

import { useMemo } from "react";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";

import { DeleteSignatureDialog } from "./delete-signature-dialog";
import { createAssinaturaColumns } from "../table/assinatura-columns";
import { useAssinaturasRealizadas } from "../hooks/use-assinaturas-realizadas";

type Props = {
  matricula: string;
};

export default function FuncionarioAssinaturasRealizadas({ matricula }: Props) {
  const {
    documentos,
    loading,
    deleting,
    dialogOpen,
    exportar,
    abrirDialog,
    fecharDialog,
    confirmarDelete,
  } = useAssinaturasRealizadas(matricula);

  const columns = useMemo(
    () =>
      createAssinaturaColumns({
        onDelete: abrirDialog,
      }),
    [abrirDialog],
  );

  if (loading) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-sm font-medium">Carregando documentos...</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="bg-green-600" onClick={exportar}>
            Exportar Excel
          </Button>
        </div>

        <DataTable columns={columns} data={documentos} />
      </div>

      <DeleteSignatureDialog
        open={dialogOpen}
        loading={deleting}
        onOpenChange={fecharDialog}
        onConfirm={confirmarDelete}
      />
    </>
  );
}
