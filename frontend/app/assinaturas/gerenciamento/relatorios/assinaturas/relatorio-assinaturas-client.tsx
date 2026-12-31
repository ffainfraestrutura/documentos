"use client";

import { useMemo, useRef, useState } from "react";
import { Download, FileCheck2, Search, X } from "lucide-react";
import * as XLSX from "xlsx";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { DataTable } from "@/components/data-table";
import { columns } from "./table/assinaturas-columns";

import { RelatorioAssinatura } from "@/types/relatorio-assinatura";
import { buscarRelatorioAssinaturas } from "./actions/relatorio-assinaturas";

type Props = {
  documentos: RelatorioAssinatura[];
};

type Aba = "assinados" | "nao-assinados";

type Filtros = {
  funcionario: string;
  ccusto: string;
  dataInicio: string;
  dataFim: string;
};

const TODOS = "todos";

export default function RelatorioAssinaturasClient({
  documentos,
}: Props) {
  const [aba, setAba] = useState<Aba>("nao-assinados");

  const [assinados, setAssinados] =
    useState<RelatorioAssinatura[] | null>(null);

  const [loadingAssinados, setLoadingAssinados] = useState(false);

  const [funcionario, setFuncionario] = useState("");
  const [ccusto, setCcusto] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const [filtrosAplicados, setFiltrosAplicados] =
    useState<Filtros>({
      funcionario: "",
      ccusto: "",
      dataInicio: "",
      dataFim: "",
    });

  const [page, setPage] = useState(1);

  const requestIdRef = useRef(0);

  /**
   * Não assinados:
   *   documentos já veio da Server Component.
   *
   * Assinados:
   *   carregados somente na primeira vez que a aba é aberta.
   */
  const dadosBrutos =
    aba === "nao-assinados"
      ? documentos
      : assinados ?? [];

  /**
   * Carrega os assinados somente uma vez.
   */
  async function carregarAssinados() {
    if (assinados !== null || loadingAssinados) {
      return;
    }

    const requestId = ++requestIdRef.current;

    setLoadingAssinados(true);

    try {
      const resultado =
        await buscarRelatorioAssinaturas();

      if (requestId !== requestIdRef.current) {
        return;
      }

      setAssinados(resultado);
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      console.error(error);
      setAssinados([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoadingAssinados(false);
      }
    }
  }

  const carregando =
    aba === "assinados" && loadingAssinados;

  /**
   * Centros de custo disponíveis.
   */
  const centrosCusto = useMemo(() => {
    const unicos = new Set(
      dadosBrutos
        .map((item) => item.centro_custo)
        .filter(
          (valor): valor is string => Boolean(valor)
        )
    );

    return Array.from(unicos).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [dadosBrutos]);

  /**
   * Filtros client-side.
   */
  const dadosFiltrados = useMemo(() => {
    const funcionarioBusca =
      filtrosAplicados.funcionario
        .trim()
        .toLowerCase();

    return dadosBrutos.filter((item) => {
      /*
       * FUNCIONÁRIO
       *
       * Pesquisa por:
       * - matrícula
       * - nome
       */
      if (funcionarioBusca) {
        const matricula =
          item.matricula?.toLowerCase() ?? "";

        const nome =
          item.nome?.toLowerCase() ?? "";

        const encontrouFuncionario =
          matricula.includes(funcionarioBusca) ||
          nome.includes(funcionarioBusca);

        if (!encontrouFuncionario) {
          return false;
        }
      }

      /*
       * CENTRO DE CUSTO
       */
      if (
        filtrosAplicados.ccusto &&
        item.centro_custo !== filtrosAplicados.ccusto
      ) {
        return false;
      }

      /*
       * PERÍODO DE ASSOCIAÇÃO
       */
      if (
        filtrosAplicados.dataInicio ||
        filtrosAplicados.dataFim
      ) {
        if (!item.associado_em) return false;

        // Extrai no formato YYYY-MM-DD
        const dataAssociado = item.associado_em.slice(0, 10);

        if (
          filtrosAplicados.dataInicio &&
          dataAssociado < filtrosAplicados.dataInicio
        ) {
          return false;
        }

        if (
          filtrosAplicados.dataFim &&
          dataAssociado > filtrosAplicados.dataFim
        ) {
          return false;
        }
      }

      return true;
    });
  }, [dadosBrutos, filtrosAplicados]);

  /**
   * Função para exportar os dados exibidos/filtrados para Excel (.xlsx)
   */
  function exportarExcel() {
    if (!dadosFiltrados.length) return;

    // Mapeamento dos objetos para cabeçalhos legíveis no Excel
    const dadosMapeados = dadosFiltrados.map((item: any) => ({
      Matrícula: item.matricula ?? "-",
      Nome: item.nome ?? "-",
      "Centro de Custo": item.centro_custo ?? "-",
      Documento: item.documento ?? item.titulo ?? "-",
      "Data de Associação": item.associado_em
        ? new Date(item.associado_em).toLocaleDateString("pt-BR")
        : "-",
      Status: aba === "nao-assinados" ? "Pendente" : "Assinado",
      ...(item.assinado_em
        ? {
            "Data de Assinatura": new Date(
              item.assinado_em
            ).toLocaleDateString("pt-BR"),
          }
        : {}),
    }));

    // Cria a planilha e a pasta de trabalho
    const worksheet = XLSX.utils.json_to_sheet(dadosMapeados);
    const workbook = XLSX.utils.book_new();

    const nomeAba = aba === "nao-assinados" ? "Não Assinados" : "Assinados";
    XLSX.utils.book_append_sheet(workbook, worksheet, nomeAba);

    // Ajusta a largura das colunas automaticamente com base no conteúdo
    const colunasLargura = Object.keys(dadosMapeados[0] || {}).map((key) => ({
      wch: Math.max(
        key.length,
        ...dadosMapeados.map((row) =>
          String((row as any)[key] || "").length
        )
      ) + 3,
    }));
    worksheet["!cols"] = colunasLargura;

    // Nome do arquivo com a data atual
    const dataAtual = new Date().toISOString().slice(0, 10);
    const nomeArquivo = `relatorio_assinaturas_${aba}_${dataAtual}.xlsx`;

    // Baixa o arquivo Excel
    XLSX.writeFile(workbook, nomeArquivo);
  }

  function aplicarFiltros() {
    setPage(1);

    setFiltrosAplicados({
      funcionario,
      ccusto,
      dataInicio,
      dataFim,
    });
  }

  function limparFiltros() {
    setFuncionario("");
    setCcusto("");
    setDataInicio("");
    setDataFim("");

    setPage(1);

    setFiltrosAplicados({
      funcionario: "",
      ccusto: "",
      dataInicio: "",
      dataFim: "",
    });
  }

  async function mudarAba(novaAba: Aba) {
    if (novaAba === aba) {
      return;
    }

    setAba(novaAba);
    setPage(1);

    setFuncionario("");
    setCcusto("");
    setDataInicio("");
    setDataFim("");

    setFiltrosAplicados({
      funcionario: "",
      ccusto: "",
      dataInicio: "",
      dataFim: "",
    });

    if (novaAba === "assinados") {
      await carregarAssinados();
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-2">
            <FileCheck2 className="h-5 w-5 text-blue-600" />
          </div>

          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Relatório de Assinaturas
            </h1>

            <p className="text-sm text-gray-500">
              Consulte os documentos assinados e pendentes dos funcionários.
            </p>
          </div>
        </div>

        {/* BOTÃO EXPORTAR EXCEL */}
        <Button
          variant="outline"
          onClick={exportarExcel}
          disabled={carregando || dadosFiltrados.length === 0}
          className="flex items-center gap-2 border-green-600 text-green-700 hover:bg-green-50 hover:text-green-800"
        >
          <Download className="h-4 w-4" />
          Exportar Excel
        </Button>
      </div>

      {/* FILTROS */}
      <Card>
        <CardContent className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">Filtros</h2>
          </div>

          {/* Grid com 5 colunas iguais para uniformizar o tamanho de todos os campos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">

            {/* FUNCIONÁRIO */}
            <div className="w-full">
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Funcionário
              </label>
              <Input
                placeholder="Matrícula ou nome"
                value={funcionario}
                onChange={(event) => setFuncionario(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") aplicarFiltros();
                }}
              />
            </div>

            {/* CENTRO DE CUSTO */}
            <div className="w-full">
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Centro de custo
              </label>
              <Select
                value={ccusto || TODOS}
                onValueChange={(value) =>
                  setCcusto(value === TODOS ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos os centros" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TODOS}>
                    Todos os centros de custo
                  </SelectItem>
                  {centrosCusto.map((centroCusto) => (
                    <SelectItem key={centroCusto} value={centroCusto}>
                      {centroCusto}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* PERÍODO - DATA INICIAL */}
            <div className="w-full">
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Associação (De)
              </label>
              <Input
                type="date"
                value={dataInicio}
                onChange={(event) => setDataInicio(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") aplicarFiltros();
                }}
              />
            </div>

            {/* PERÍODO - DATA FINAL */}
            <div className="w-full">
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Associação (Até)
              </label>
              <Input
                type="date"
                value={dataFim}
                onChange={(event) => setDataFim(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") aplicarFiltros();
                }}
              />
            </div>

            {/* BOTÕES DE AÇÃO */}
            <div className="flex items-center gap-2 w-full pt-2 sm:pt-0">
              <Button onClick={aplicarFiltros} className="flex-1">
                <Search className="mr-2 h-4 w-4" />
                Filtrar
              </Button>

              <Button
                variant="outline"
                onClick={limparFiltros}
                title="Limpar filtros"
                className="flex-1"
              >
                <X className="mr-2 h-4 w-4" />
                Limpar
              </Button>
            </div>

          </div>
        </CardContent>
      </Card>

      {/* TABELA */}
      <Card className="rounded-2xl border border-gray-200 shadow-sm">
        <CardContent className="p-0">
          {/* ABAS */}
          <div className="flex border-b px-5 pt-4">
            <button
              onClick={() =>
                mudarAba("nao-assinados")
              }
              className={`border-b-2 px-4 pb-3 text-sm font-medium transition-colors ${aba === "nao-assinados"
                ? "border-orange-600 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              Não assinados
            </button>

            <button
              onClick={() =>
                mudarAba("assinados")
              }
              className={`border-b-2 px-4 pb-3 text-sm font-medium transition-colors ${aba === "assinados"
                ? "border-green-600 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              Assinados
            </button>
          </div>

          {/* TABELA */}
          <div className="p-5">
            {carregando ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Carregando assinados...
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={dadosFiltrados}
                primaryColumnId="documento"
              />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}