"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Users } from "lucide-react";

import TransferList from "@/components/transfer-list";

import { formatarData } from "@/utils/data";

import { useGrupoUsuarios } from "./hooks/use-grupo-usuarios";

interface PageClientProps {
  id: string;
  grupo: any;
  disponiveis: any[];
  vinculados: any[];
}

export default function PageClient({
  id,
  grupo,
  disponiveis,
  vinculados,
}: PageClientProps) {
  const {
    left,
    right,
    isLoading,
    registrarAtribuicao,
    registrarDesatribuicao,
    aplicarAlteracoes,
  } = useGrupoUsuarios({
    id,
    disponiveis,
    vinculados,
  });

  const isAtivo = grupo.status === "ATIVO";

  return (
    <div className="flex flex-col gap-4 p-6">
      <Card className="w-full shadow-md border border-gray-200 rounded-2xl border-b-0">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <h1 className="text-xl font-semibold text-gray-800">{grupo.nome}</h1>

          <Badge
            className={
              isAtivo
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }
          >
            {grupo.status}
          </Badge>
        </CardHeader>

        <CardContent>
          <p>Criado em: {formatarData(grupo.created_at)}</p>

          <p>Criado por: {grupo.created_by}</p>
        </CardContent>
      </Card>

      <Card className="pb-0">
        <CardContent>
          <Tabs defaultValue="tab1" className="flex flex-col">
            <TabsList className="w-full justify-start gap-1 bg-transparent border-b p-0">
              <TabsTrigger
                value="tab1"
                className="data-[state=active]:text-blue-600"
              >
                <Users className="w-4 h-4" />
                Atribuir Funcionários
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tab1" className="py-6">
              {isLoading ? (
                <p>Carregando...</p>
              ) : (
                <TransferList
                  initialLeft={left}
                  initialRight={right}
                  leftTitle="Usuários Disponíveis"
                  rightTitle="Usuários Vinculados"
                  onMoveToRight={(items) =>
                    registrarAtribuicao(items.map((item) => item.id.toString()))
                  }
                  onMoveToLeft={(items) =>
                    registrarDesatribuicao(
                      items.map((item) => item.id.toString()),
                    )
                  }
                  onApply={aplicarAlteracoes}
                />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
