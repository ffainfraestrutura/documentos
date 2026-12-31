"use client"

import { useState } from "react";
import { Search } from "lucide-react";

import { useDocumentosFilter }
  from "../hooks/use-documentos-filter";

import { useInfiniteScroll }
  from "@/hooks/use-infinite-scroll";
import { Input } from "@/components/ui/input";
import { Documento } from "../types/documento";
import DocumentoCard from "./documento-card";

type Props = { data: Documento[]; historico?: boolean; hasRubricaAssinada?: boolean; user: any; };

export function CardGrid({
  data,
  historico = false,
  hasRubricaAssinada = true,
  user
}: Props) {

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered =
    useDocumentosFilter(data, search);

  const visible =
    filtered.slice(0, page * 10);

  const ref =
    useInfiniteScroll(
      () => setPage(p => p + 1)
    );

  return (

    <div className="flex flex-col gap-4">

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          value={search}
          onChange={
            e => {
              setSearch(e.target.value);
              setPage(1)
            }}
          placeholder="Buscar documentos..."
          className="pl-9 bg-white/10 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-cyan-500 focus-visible:border-cyan-500 transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {
          visible.map(doc => (
            <DocumentoCard
              key={doc.id}
              documento={doc}
              historico={historico}
              hasRubrica={hasRubricaAssinada}
              user={user}
            />
          ))
        }
      </div>

      <div ref={ref} />

    </div>

  )

}