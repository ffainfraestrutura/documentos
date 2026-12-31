import { Suspense } from "react";
import FuncionariosClient from "./funcionarios-client";
import { fetchFuncionarios } from "@/services/server/funcionarios";
import { LoadingSkeleton } from "@/components/loading-skeleton";

async function Funcionarios() {
  let response = [];
  let errorMessage = null;

  try {
    response = await fetchFuncionarios();
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : String(error) || "Erro ao buscar documentos";
  }

  const funcionarios = response;

  return (
    <FuncionariosClient funcionarios={funcionarios} errorFromServer={errorMessage} />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <Funcionarios />
    </Suspense>
  );
}
