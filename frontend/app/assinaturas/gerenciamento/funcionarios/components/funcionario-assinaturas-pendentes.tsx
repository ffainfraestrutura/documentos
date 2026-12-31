"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table";
import { fetchDocumentosPendentes } from "@/services/server/funcionarios";
import { ColumnDef } from "@tanstack/react-table";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatarData } from "@/utils/data";

type Props = {
  matricula: string;
};

type AssinaturaPendente = {
  created_at: string;
  documento: {
    titulo: string;
    grupo: {
      nome: string;
    };
  };
};

function exportarExcel(data: AssinaturaPendente[]) {
  const dadosFormatados = data.map((item) => ({
    Titulo: item.documento.titulo,
    Grupo: item.documento.grupo.nome,
    "Data Associação": formatarData(item.created_at),
  }));

  const worksheet = XLSX.utils.json_to_sheet(dadosFormatados);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Assinaturas");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(blob, "documentos_pendentes.xlsx");
}

export default function FuncionarioAssinaturasPendentes({ matricula }: Props) {
  const columns: ColumnDef<AssinaturaPendente>[] = [
    {
      accessorFn: (row) => row.documento.titulo,
      id: "titulo",
      header: "Título",
    },
    {
      accessorFn: (row) => row.documento.grupo.nome,
      id: "grupo",
      header: "Grupo",
    },
    {
      accessorFn: (row) => formatarData(row.created_at),
      id: "data",
      header: "Data Associação",
    },
  ];
  const [isLoading, setIsLoading] = useState(true);
  const [documentosPendentes, setDocumentosPendentes] = useState<
    AssinaturaPendente[]
  >([]);

  useEffect(() => {
    async function carregarDocumentos() {
      try {
        setIsLoading(true);

        const documentos = await fetchDocumentosPendentes(matricula);

        setDocumentosPendentes(documentos);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setIsLoading(false);
      }
    }

    carregarDocumentos();
  }, [matricula]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-sm font-medium">Carregando documentos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          className="bg-green-600"
          onClick={() => exportarExcel(documentosPendentes)}
        >
          Exportar Excel
        </Button>
      </div>

      <DataTable columns={columns} data={documentosPendentes} />
    </div>
  );
}
