import { fetchGrupo } from "@/services/server/grupos";
import PageClient from "./page-client";
import {
  fetchFuncionariosDisponiveis,
  fetchFuncionariosVinculados,
} from "@/services/server/grupos";

export default async function Page({ params }: any) {
  const { id } = await params;

  const [grupo, disponiveis, vinculados]:any[] = await Promise.all([
    fetchGrupo(id),
    fetchFuncionariosDisponiveis(id),
    fetchFuncionariosVinculados(id),
  ]);

  return (
    <PageClient
      id={id}
      grupo={grupo}
      disponiveis={disponiveis}
      vinculados={vinculados}
    />
  );
}
