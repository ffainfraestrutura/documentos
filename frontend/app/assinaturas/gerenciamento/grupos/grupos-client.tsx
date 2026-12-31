"use client";

import { DataTable } from "@/components/data-table";
import { useMemo } from "react";
import { getColumns } from "./grupos-columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { deleteGrupo } from "@/services/server/grupos";
import type { Grupo } from "@/types/grupo";

type HomeClientProps = {
  grupos: Grupo[];
};

export default function GruposClient({ grupos }: HomeClientProps) {
  const columns = useMemo(() => getColumns(deleteGrupo), []);

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">Grupos</h1>
            <p className="text-sm text-gray-500">
              Gerencie e acompanhe seus grupos
            </p>
          </div>
        </div>
      </div>
      <Card className="rounded-2xl shadow-sm border border-gray-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Lista de grupos
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-2">
          <DataTable columns={columns} data={grupos} />
        </CardContent>
      </Card>
    </div>
  );
}
