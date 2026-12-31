import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatarData } from "@/utils/data";

export default async function DocumentoInfo({ documento }: any) {
  const documentoUrl = /^https?:\/\//i.test(documento.documento ?? '')
    ? documento.documento
    : `${process.env.NEXT_PUBLIC_FILES_URL ?? 'https://files.painel-telecom.com/'}${String(documento.documento ?? '').replace(/^\/+/, '')}`;
  try {
    if (!documento) {
      return (
        <Card className="w-full shadow-md border border-gray-200 rounded-2xl">
          <CardContent className="p-6">
            <p className="text-gray-600">Documento não encontrado</p>
          </CardContent>
        </Card>
      );
    }

    const isAtivo = documento.status === "ATIVO";

    return (
      <div className="flex flex-row gap-4 mb-0">
        {/* Card principal - 65% */}
        <Card className="w-[65%] shadow-md border border-gray-200 rounded-2xl border-b-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <h1 className="text-xl font-semibold text-gray-800">
              {documento.titulo}
            </h1>
            <Badge
              className={
                isAtivo
                  ? "bg-green-100 text-green-700 border border-green-300 hover:bg-green-100"
                  : "bg-red-100 text-red-700 border border-red-300 hover:bg-red-100"
              }
            >
              {documento.status}
            </Badge>
          </CardHeader>
          <CardContent>
            <p>Criado em: {formatarData(documento.created_at)}</p>
            <p>Criado por: {documento.created_by || "N/A"}</p>
          </CardContent>
        </Card>

        {/* Card secundário - 35% */}
        <Card className="w-[35%] shadow-md border border-gray-200 rounded-2xl self-start">
          <CardHeader className="pb-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Descrição
            </h2>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-gray-700 text-sm leading-relaxed">
              {documento.descricao || "N/A"}
            </p>

            <Separator className="my-3 h-[2px]" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-600">
                <FileText className="w-5 h-5" />
                <span className="text-sm">Documento</span>
              </div>
              <Button asChild variant="outline" size="sm">
                <a
                  href={documentoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visualizar
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("Erro ao carregar documento:", error);
    return (
      <Card className="w-full shadow-md border border-gray-200 rounded-2xl">
        <CardContent className="p-6">
          <p className="text-red-600">Erro ao carregar documento</p>
        </CardContent>
      </Card>
    );
  }
}
