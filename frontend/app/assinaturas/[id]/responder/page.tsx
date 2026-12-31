import { fetchFormulario } from "@/services/server/documentos";
import PreencherClient from "./responder-client";
import { cookies } from "next/headers";

export default async function Preencher({ params }: any) {
  const cookieStore = await cookies();
  const userCookie = cookieStore.get("user");

  const user = userCookie
    ? JSON.parse(decodeURIComponent(userCookie.value))
    : null;

  const id = (await params).id;

  const matricula = user.matricula;
  const data = await fetchFormulario(id, matricula);

  if (!data) {
    return <p>Erro ao carregar</p>;
  }

  return <PreencherClient data={data} id={id} matricula={matricula} />;
}
