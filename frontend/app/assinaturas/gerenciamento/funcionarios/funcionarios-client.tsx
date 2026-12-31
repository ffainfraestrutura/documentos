"use client";

import { DataTable } from "@/components/data-table";
import { getColumns } from "./table/funcionarios-columns";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { Funcionario } from "@/types/funcionario";

type FuncionariosArray = {
  funcionarios: Funcionario[];
  errorFromServer: string | null;
};

export default function FuncionariosClient({
  funcionarios: funcionarios,
  errorFromServer: errorFromServer,
}: FuncionariosArray) {

  const columns = getColumns();

  useEffect(() => {
    if (errorFromServer) {
      console.log("Erro detectado:", errorFromServer);
      // Tenta disparar após 100ms para garantir que o Toaster já existe
      const timer = setTimeout(() => {
        toast.error(errorFromServer);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [errorFromServer]);

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Funcionários
            </h1>
            <p className="text-sm text-gray-500">
              Gerencie os documentos associados a funcionários
            </p>
          </div>
        </div>
      </div>

      {/* CARD TABELA */}
      <Card className="rounded-2xl shadow-sm border border-gray-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Lista de funcionários
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <DataTable
            columns={columns}
            data={funcionarios}
            primaryColumnId={"titulo"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
