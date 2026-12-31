"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx"; // 1. Importação do XLSX

import { DataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download } from "lucide-react";

import { UploadAssinatura } from "./components/upload-rubrica";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useRubricasFiltros } from "./hooks/use-rubricas-filtros";
import { useRubricaModal } from "./hooks/use-rubrica-modal";

import {
  Registro,
  RubricaFilterService,
} from "@/services/client/rubricas-filter";

import { RubricaImageService } from "@/services/client/rubrica-image";

import { createRubricasColumns } from "./rubricas-columns";

interface RubricasClientProps {
  initialData: Registro[];
}

export default function RubricasClient({ initialData }: RubricasClientProps) {
  const [dados, setDados] = useState(initialData);
  const [assinaturaExiste, setAssinaturaExiste] = useState(true);
  const [reloadImage, setReloadImage] = useState(0);

  const filtros = useRubricasFiltros();
  const modal = useRubricaModal();

  const dadosFiltrados = useMemo(
    () =>
      RubricaFilterService.filtrar(dados, {
        matricula: filtros.matricula,
        nome: filtros.nome,
        assinado: filtros.assinado,
      }),
    [dados, filtros.matricula, filtros.nome, filtros.assinado]
  );

  const columns = useMemo(() => createRubricasColumns(modal.abrir), []);

  const rubricaSelecionada = useMemo(
    () =>
      dados.find(
        (rubrica) => rubrica.matricula === modal.matricula
      ),
    [dados, modal.matricula]
  );

  const handleCheckSuccess = (
    matricula: string,
    checkedBy: string
  ) => {
    setDados((prev) =>
      prev.map((rubrica) =>
        rubrica.matricula === matricula
          ? {
              ...rubrica,
              checked: 1,
              checked_by: checkedBy,
            }
          : rubrica
      )
    );
  };

  // 2. Função de exportação para Excel
  const handleExportarExcel = () => {
    // Mapeia os dados filtrados para o formato desejado do Excel (sem a coluna de Ações)
    const dadosExcel = dadosFiltrados.map((item) => ({
      "Matrícula": item.matricula,
      "Nome": item.nome,
      "C. Custo": item.ccusto,
      "Assinado": item.assinado ? "Sim" : "Não Assinado",
      "Checado": item.checked ? "Sim" : "Não Checado",
      "Checado por": item.checked_by || "-",
    }));

    // Cria a planilha e a pasta de trabalho
    const worksheet = XLSX.utils.json_to_sheet(dadosExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rubricas");

    // Faz o download do arquivo .xlsx
    XLSX.writeFile(workbook, `rubricas_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <>
      <div className="md:p-6 space-y-6">
        <Card className="rounded-2xl shadow-sm border border-gray-200">
          <CardContent className="pt-2 grid grid-cols-1 md:grid-cols-10 gap-4 p-4">
            <Input
              className="md:col-span-2"
              placeholder="Matrícula"
              value={filtros.matricula}
              onChange={(e) => filtros.setMatricula(e.target.value)}
            />

            <Input
              className="md:col-span-2"
              placeholder="Nome"
              value={filtros.nome}
              onChange={(e) => filtros.setNome(e.target.value)}
            />

            <select
              className="border rounded px-3 py-2 text-sm md:col-span-2"
              value={filtros.assinado}
              onChange={(e) =>
                filtros.setAssinado(e.target.value as "todos" | "sim" | "nao")
              }
            >
              <option value="todos">Todos</option>
              <option value="sim">Assinados</option>
              <option value="nao">Não Assinados</option>
            </select>

            <div className="md:col-span-2 flex gap-2">
              <Button
                className="w-full"
                variant="outline"
                onClick={filtros.limpar}
              >
                Limpar
              </Button>
              <Button
                className="w-full md:col-span-2"
                variant="default"
                onClick={handleExportarExcel}
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar Excel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border border-gray-200">
          <CardContent>
            <DataTable
              columns={columns}
              data={dadosFiltrados}
              primaryColumnId="nome"
            />
          </CardContent>
        </Card>
      </div>

      <Dialog open={modal.open} onOpenChange={modal.setOpen}>
        <DialogContent className="md:max-w-2xl bg-white p-6 rounded-2xl shadow-xl max-h-[85vh] overflow-y-auto scrollbar-hide">
          <DialogHeader>
            <DialogTitle>Assinatura — Matrícula {modal.matricula}</DialogTitle>
          </DialogHeader>

          {modal.matricula && (
            <div className="space-y-4">
              {assinaturaExiste ? (
                <img
                  src={RubricaImageService.getImageUrl(modal.matricula!)}
                  alt="Assinatura"
                  onLoad={() => setAssinaturaExiste(true)}
                  onError={() => setAssinaturaExiste(false)}
                />
              ) : (
                <div className="rounded-lg border border-dashed p-8 text-center text-gray-500">
                  Nenhuma assinatura cadastrada.
                </div>
              )}

              <UploadAssinatura
                matricula={modal.matricula}
                checked={Boolean(rubricaSelecionada?.checked)}
                onUploadSuccess={() =>
                  setReloadImage((prev) => prev + 1)
                }
                onCheckSuccess={handleCheckSuccess}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}