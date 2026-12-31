"use client";

import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import ModalNovoDocumento from "@/app/assinaturas/gerenciamento/documentos/components/modal-novo-documento";

import { getColumns } from "./columns";
import { getColumnsInativos } from "./columnsInativos";

import { Documento } from "@/types/documento";

import { DocumentosHeader } from "./components/documentos-header";
import { DocumentosTable } from "./components/documentos-table";

import { useDocumentosPage } from "./hooks/use-documentos-page";

interface Props {
  documentos: Documento[];
  errorFromServer: string | null;
}

export default function DocumentosClient({
  documentos: initialDocumentos,
  errorFromServer,
}: Props) {
  const page = useDocumentosPage(initialDocumentos, errorFromServer);

  const columns = getColumns(page.handleSuccess, toast.error, page.handleEdit);

  const columnsInativos = getColumnsInativos();

  return (
    <div className="p-6 flex flex-col gap-6">
      <DocumentosHeader onCreate={() => page.setOpen(true)} />

      <Card className="rounded-2xl shadow-sm border border-gray-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Lista de documentos
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-2">
          <DocumentosTable
            tab={page.tab}
            setTab={page.setTab}
            documentos={page.documentos}
            documentosInativos={page.documentosInativos}
            columns={columns}
            columnsInativos={columnsInativos}
            isLoading={page.loadingHistorico || page.loadingInativos}
          />
        </CardContent>
      </Card>

      <ModalNovoDocumento
        open={page.open || page.openEdit}
        documento={page.documentoEditando}
        isEdit={!!page.documentoEditando}
        onSuccess={page.handleSuccess}
        onError={toast.error}
        onClose={(value) => {
          page.setOpen(value);
          page.setOpenEdit(value);

          if (!value) {
            page.setDocumentoEditando(null);
          }
        }}
      />
    </div>
  );
}
