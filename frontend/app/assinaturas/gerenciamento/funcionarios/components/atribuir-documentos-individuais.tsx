"use client";

import { DataTable } from "../../../../../components/data-table";
import { Plus } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ModalNovoDocumento from "@/app/assinaturas/gerenciamento/documentos/components/modal-novo-documento";
import { useDocumentosIndividuais } from "../hooks/use-documentos-individuais";
import { getColumns } from "../table/documentos-individuais-columns";

type Props = {
  matricula: string;
};

export default function AtribuirDocumentoIndividual({ matricula }: Props) {
  const page = useDocumentosIndividuais(matricula);

  const columns = getColumns(page.handleDelete);

  if (page.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-sm font-medium">Carregando documentos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-lg font-semibold">Documentos Individuais</h2>
          <p className="text-sm text-muted-foreground">
            Gerencie os documentos vinculados ao funcionário.
          </p>
        </div>

        <Button onClick={() => page.setOpen(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Novo Documento
        </Button>
      </div>

      <DataTable columns={columns} data={page.documentos} />

      <ModalNovoDocumento
        open={page.open}
        individual
        matricula={matricula}
        onClose={page.setOpen}
        onSuccess={page.handleSuccess}
        onError={page.handleSuccess}
      />
    </div>
  );
}
