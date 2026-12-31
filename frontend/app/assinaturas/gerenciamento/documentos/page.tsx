import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { DocumentosContainer } from "./components/documentos-container";

export default function Home() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <DocumentosContainer />
    </Suspense>
  );
}
