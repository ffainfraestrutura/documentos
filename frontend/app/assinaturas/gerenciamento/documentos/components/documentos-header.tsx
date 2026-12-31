// components/documentos-header.tsx

import { Button } from "@/components/ui/button";
import { FileText, Plus } from "lucide-react";

interface Props {
  onCreate: () => void;
}

export function DocumentosHeader({ onCreate }: Props) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-xl">
          <FileText className="w-5 h-5 text-blue-600" />
        </div>

        <div>
          <h1 className="text-xl font-semibold text-gray-800">Documentos</h1>

          <p className="text-sm text-gray-500">
            Gerencie e acompanhe seus documentos
          </p>
        </div>
      </div>

      <Button
        onClick={onCreate}
        className="flex items-center gap-2 shadow-sm text-lg bg-blue-600 px-4 py-6"
      >
        <Plus className="w-4 h-4" />
        Novo Documento
      </Button>
    </div>
  );
}
