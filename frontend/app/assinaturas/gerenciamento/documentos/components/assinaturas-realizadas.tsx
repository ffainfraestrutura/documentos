"use client";

import { DataTable } from "@/components/data-table";
import { ClipboardList, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ColumnDef } from "@tanstack/react-table";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { formatarData } from "@/utils/data";

type CampoExtra = {
  campo_id: number;
  nome: string;
  label: string | null;
  tipo: string;
  valor_texto: string | null;
  valor_opcao: string | null;
  opcao_label: string | null;
  preenchido_por: "ASSOCIADOR" | "FUNCIONARIO";
};

type AssinaturaRealizada = {
  usuario_matricula: string;
  nome: string;
  centro_custo: string | null;
  assinado_em: string;
  arquivo_assinatura: string | null;
  documento?: string;
  campos_extras?: CampoExtra[];
};

type AssinaturasRealizadasProps = {
  assinaturasRealizadas: AssinaturaRealizada[];
};

function obterValorCampo(campo: CampoExtra): string {
  return (
    campo.opcao_label ||
    campo.valor_texto ||
    campo.valor_opcao ||
    "-"
  );
}

function obterNomeCampo(campo: CampoExtra): string {
  return campo.label?.trim() || campo.nome;
}

export default function AssinaturasRealizadas({
  assinaturasRealizadas,
}: AssinaturasRealizadasProps) {
  // Identifica todos os campos extras existentes nos registros.
  const colunasExtras = Array.from(
    new Map(
      assinaturasRealizadas.flatMap((item) =>
        (item.campos_extras ?? []).map((campo) => [
          campo.campo_id,
          {
            id: campo.campo_id,
            nome: obterNomeCampo(campo),
          },
        ]),
      ),
    ).values(),
  );

  const columns: ColumnDef<AssinaturaRealizada>[] = [
    {
      accessorKey: "usuario_matricula",
      header: "Matrícula",
    },
    {
      accessorKey: "nome",
      header: "Nome",
    },
    {
      accessorKey: "centro_custo",
      header: "Centro de Custo",
      cell: ({ row }) => row.original.centro_custo || "-",
    },
    {
      accessorKey: "assinado_em",
      header: "Data Assinatura",
      cell: ({ row }) =>
        row.original.assinado_em
          ? formatarData(row.original.assinado_em)
          : "-",
    },
    {
      id: "detalhes",
      header: "Campos Extras",
      cell: ({ row }) => {
        const campos = row.original.campos_extras ?? [];

        if (campos.length === 0) {
          return (
            <span className="text-muted-foreground">-</span>
          );
        }

        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Ver campos extras de ${row.original.nome}`}
                title="Ver campos extras"
              >
                <ClipboardList className="h-4 w-4" />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              className="w-80 max-h-96 overflow-y-auto"
            >
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold">
                    Campos Extras
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {row.original.nome}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Matrícula: {row.original.usuario_matricula}
                  </p>
                </div>

                <div className="space-y-3">
                  {campos.map((campo) => (
                    <div
                      key={campo.campo_id}
                      className="border-b pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-medium">
                        {obterNomeCampo(campo)}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {obterValorCampo(campo)}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Preenchido por:{" "}
                        {campo.preenchido_por === "FUNCIONARIO"
                          ? "Funcionário"
                          : "Associador"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        );
      },
    },
    {
      accessorKey: "arquivo_assinatura",
      header: "Visualizar Assinatura",
      cell: ({ row }) => {
        const url = row.original.arquivo_assinatura;

        if (!url) {
          return (
            <span className="text-muted-foreground">-</span>
          );
        }

        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visualizar assinatura de ${row.original.nome}`}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Visualizar assinatura"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </a>
        );
      },
    },
  ];

  function exportarExcel(data: AssinaturaRealizada[]) {
    const dadosFormatados = data.map((item) => {
      const linha: Record<string, string> = {
        Matrícula: item.usuario_matricula,
        Nome: item.nome,
        "Centro de Custo": item.centro_custo ?? "",
        "Data Assinatura": item.assinado_em
          ? formatarData(item.assinado_em)
          : "",
      };

      for (const coluna of colunasExtras) {
        const campo = (item.campos_extras ?? []).find(
          (extra) => extra.campo_id === coluna.id,
        );

        linha[coluna.nome] = campo
          ? obterValorCampo(campo)
          : "";
      }

      return linha;
    });

    const worksheet = XLSX.utils.json_to_sheet(dadosFormatados);

    // Ajusta a largura de cada coluna conforme o conteúdo.
    const chaves = dadosFormatados.length
      ? Object.keys(dadosFormatados[0])
      : [
          "Matrícula",
          "Nome",
          "Centro de Custo",
          "Data Assinatura",
          ...colunasExtras.map((campo) => campo.nome),
        ];

    worksheet["!cols"] = chaves.map((chave) => ({
      wch: Math.min(
        Math.max(
          chave.length,
          ...dadosFormatados.map((linha) =>
            String(linha[chave] ?? "").length,
          ),
        ) + 2,
        50,
      ),
    }));

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Assinaturas",
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, "assinaturas.xlsx");
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          className="bg-green-600 hover:bg-green-700"
          onClick={() => exportarExcel(assinaturasRealizadas)}
        >
          Exportar Excel
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={assinaturasRealizadas}
      />
    </div>
  );
}