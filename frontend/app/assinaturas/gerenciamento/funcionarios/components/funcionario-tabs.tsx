// DocumentoClient.tsx
import { TabsContent, Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AtribuirDocumentos from "./atribuir-documentos";
import AtribuirDocumentoIndividual from "@/app/assinaturas/gerenciamento/funcionarios/components/atribuir-documentos-individuais";
import FuncionarioAssinaturasPendentes from "./funcionario-assinaturas-pendentes";
import FuncionarioAssinaturasRealizadas from "@/app/assinaturas/gerenciamento/funcionarios/components/funcionario-assinaturas-realizadas";
import { FileCheck2, FileClock, FilePlus, FolderPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  matricula: string;
};

export default function FuncionarioTabs({ matricula }: Props) {
  return (
    <Card className="pb-4">
      <CardContent>
        <Tabs defaultValue="tab1" className="flex flex-col">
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
              <FolderPlus className="w-4 h-4" />
              Atribuir Documentos
            </TabsTrigger>

            <TabsTrigger
              value="tab2"
              className="
      flex items-center gap-2 px-4 py-2.5 text-sm font-medium
      text-gray-500 rounded-none border-b-2 border-transparent
      data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600
      data-[state=active]:bg-transparent data-[state=active]:shadow-none
      hover:text-gray-700 transition-colors
    "
            >
              <FilePlus className="w-4 h-4" />
              Documento Individual
            </TabsTrigger>

            <TabsTrigger
              value="tab3"
              className="
      flex items-center gap-2 px-4 py-2.5 text-sm font-medium
      text-gray-500 rounded-none border-b-2 border-transparent
      data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600
      data-[state=active]:bg-transparent data-[state=active]:shadow-none
      hover:text-gray-700 transition-colors
    "
            >
              <FileClock className="w-4 h-4" />
              Documentos Pendentes
            </TabsTrigger>

            <TabsTrigger
              value="tab4"
              className="
      flex items-center gap-2 px-4 py-2.5 text-sm font-medium
      text-gray-500 rounded-none border-b-2 border-transparent
      data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600
      data-[state=active]:bg-transparent data-[state=active]:shadow-none
      hover:text-gray-700 transition-colors
    "
            >
              <FileCheck2 className="w-4 h-4" />
              Documentos Assinados
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab1" className="mt-4">
            <AtribuirDocumentos matricula={matricula} />
          </TabsContent>
          <TabsContent value="tab2" className="mt-4">
            <AtribuirDocumentoIndividual matricula={matricula} />
          </TabsContent>
          <TabsContent value="tab3" className="mt-4">
            <FuncionarioAssinaturasPendentes matricula={matricula} />
          </TabsContent>
          <TabsContent value="tab4" className="mt-4">
            <FuncionarioAssinaturasRealizadas matricula={matricula} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
