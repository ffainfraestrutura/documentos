"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { CardGrid } from "@/app/assinaturas/gerenciamento/documentos/components/documento-card-grid";

import { useDocumentos } from "@/hooks/useDocumentos";
import { useHomeClient } from "./hooks/use-home-client";

interface HomeClientProps {
  pendentes: any[];
  hasRubricaAssinada: boolean;
  errorFromServer: string | null;
  user: any;
}

export default function HomeClient({
  pendentes,
  hasRubricaAssinada,
  errorFromServer,
  user,
}: HomeClientProps) {
  useHomeClient({
    errorFromServer,
  });

  const { loadHistorico, historico, loadingHistorico, hasLoadedHistorico } =
    useDocumentos([]);

  return (
    <Tabs defaultValue="pendentes" className="flex flex-col">
      <TabsList className="w-full justify-start border-b bg-transparent p-0">
        <TabsTrigger
          value="pendentes"
          className="
            data-[state=active]:text-blue-600
            data-[state=active]:border-b-blue-600
            data-[state=active]:bg-transparent
            data-[state=active]:shadow-none
          "
        >
          Pendentes ({pendentes.length})
        </TabsTrigger>

        <TabsTrigger
          value="historico"
          onClick={loadHistorico}
          className="
            data-[state=active]:text-blue-600
            data-[state=active]:border-b-blue-600
            data-[state=active]:bg-transparent
            data-[state=active]:shadow-none
          "
        >
          Histórico
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pendentes" className="py-4">
        <CardGrid
          data={pendentes}
          hasRubricaAssinada={hasRubricaAssinada}
          user={user}
        />
      </TabsContent>

      <TabsContent value="historico" className="py-4">
        {loadingHistorico ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div
              className="
                h-8 w-8 
                rounded-full 
                border-4 
                border-blue-200 
                border-t-blue-600 
                animate-spin
                "
            />

            <p className="text-sm text-gray-500">Carregando histórico...</p>
          </div>
        ) : hasLoadedHistorico ? (
          historico.length > 0 ? (
            <CardGrid data={historico} historico user={user} />
          ) : (
            <div
              className="
                flex flex-col items-center justify-center
                py-16 gap-3
                text-gray-500
                "
            >
              <p>Nenhum documento no histórico.</p>

              <button
                onClick={loadHistorico}
                className="
          px-4 py-2 rounded-lg
          bg-blue-600 text-white
          hover:bg-blue-700
          transition
        "
              >
                Recarregar
              </button>
            </div>
          )
        ) : (
          <div
            className="
    flex flex-col items-center justify-center
    py-16 gap-3
  "
          >
            <p className="text-gray-500">
              O histórico ainda não foi carregado.
            </p>

            <button
              onClick={loadHistorico}
              className="
        px-4 py-2 rounded-lg
        bg-blue-600 text-white
        hover:bg-blue-700
        transition
      "
            >
              Carregar histórico
            </button>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
