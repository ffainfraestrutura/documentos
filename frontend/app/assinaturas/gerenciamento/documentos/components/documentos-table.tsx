import { DataTable } from "@/components/data-table";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { TabsContent, Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Documento } from "@/types/documento";

interface Props {
  tab: string;
  setTab: (tab: string) => void;
  documentos: Documento[];
  documentosInativos: Documento[];
  columns: any;
  columnsInativos: any;
  isLoading: boolean;
}

export function DocumentosTable({
  tab,
  setTab,
  documentos,
  documentosInativos,
  columns,
  columnsInativos,
  isLoading,
}: Props) {
  return (
    <Tabs value={tab} onValueChange={setTab} className="flex flex-col">
      <TabsList className="w-full justify-start gap-1 bg-transparent border-b border-gray-200 rounded-none p-0 h-auto">
        <TabsTrigger
          value="tab1"
          className="
            flex items-center gap-2 px-4 py-2.5 text-sm font-medium
            text-gray-500 rounded-none border-b-2 border-transparent
            data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600
            data-[state=active]:bg-transparent data-[state=active]:shadow-none
            hover:text-gray-700 transition-colors
          "
        >
          Documentos Ativos
        </TabsTrigger>

        <TabsTrigger
          value="tab2"
          className="
            flex items-center gap-2 px-4 py-2.5 text-sm font-medium
            text-gray-500 rounded-none border-b-2 border-transparent
            data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-500
            data-[state=active]:bg-transparent data-[state=active]:shadow-none
            hover:text-gray-700 transition-colors
          "
        >
          Documentos Inativos
        </TabsTrigger>
      </TabsList>

      <TabsContent value="tab1" className="mt-4">
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <DataTable
            columns={columns}
            data={documentos}
            primaryColumnId="titulo"
          />
        )}
      </TabsContent>

      <TabsContent value="tab2" className="mt-4">
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <DataTable
            columns={columnsInativos}
            data={documentosInativos}
            primaryColumnId="titulo"
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
