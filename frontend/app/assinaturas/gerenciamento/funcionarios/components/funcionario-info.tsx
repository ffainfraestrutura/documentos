import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatarData } from "@/utils/data";

export default async function FuncionarioInfo({ funcionario }: any) {
  try {
    if (!funcionario) {
      return (
        <Card className="w-full shadow-md border border-gray-200 rounded-2xl">
          <CardContent className="p-6">
            <p className="text-gray-600">Funcionário não encontrado</p>
          </CardContent>
        </Card>
      );
    }

    const isAtivo = funcionario.status === "Ativo";

    return (
      <div className="flex flex-row gap-4 mb-0">
        {/* Card principal - 65% */}
        <Card className="w-[100%] shadow-md border border-gray-200 rounded-2xl border-b-0">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <h1 className="text-xl font-semibold text-gray-800">
                {funcionario.nome}
              </h1>
              <h6 className="text-sm font-thin text-gray-600">
                {funcionario.matricula}
              </h6>
            </div>
            <Badge
              className={
                isAtivo
                  ? "bg-green-100 text-green-700 border border-green-300 hover:bg-green-100 self-start"
                  : "bg-red-100 text-red-700 border border-red-300 hover:bg-red-100 self-start"
              }
            >
              {funcionario.status}
            </Badge>
          </CardHeader>
          <CardContent>
            <p>Centro de Custo: {funcionario.setor}</p>
            <p>Admitido em: {formatarData(funcionario.admissao)}</p>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("Erro ao carregar documento:", error);
    return (
      <Card className="w-full shadow-md border border-gray-200 rounded-2xl">
        <CardContent className="p-6">
          <p className="text-red-600">Erro ao carregar funcionário</p>
        </CardContent>
      </Card>
    );
  }
}
