import { Suspense } from "react";
import FuncionarioInfo from "@/app/assinaturas/gerenciamento/funcionarios/components/funcionario-info";
import FuncionarioTabs from "@/app/assinaturas/gerenciamento/funcionarios/components/funcionario-tabs";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { fetchFuncionario } from "@/services/server/funcionarios";

export default async function Page({ params }: any) {
  const { matricula } = await params;
  const funcionario = await fetchFuncionario(matricula);
  return (
    <div className="flex flex-col gap-4 p-6">
      <Suspense fallback={<LoadingSkeleton />}>
        <FuncionarioInfo funcionario={funcionario} />
      </Suspense>

      <Suspense fallback={<LoadingSkeleton />}>
        <FuncionarioTabs matricula={matricula} />
      </Suspense>
    </div>
  );
}
