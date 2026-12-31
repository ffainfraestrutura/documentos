import { fetchGrupos } from "@/services/server/grupos";
import GruposClient from "./grupos-client";
import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/loading-skeleton";

async function Grupos() {
  try {
    const grupos = await fetchGrupos();

    return <GruposClient grupos={grupos} />;
  } catch (error) {
    console.error(error);

    return <div>Erro ao carregar grupos.</div>;
  }
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <Grupos />
    </Suspense>
  );
}
