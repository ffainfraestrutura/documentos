"use client";

import { DataTable } from "@/components/data-table";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

type assinaturasPendentes = {
    matricula: string;
    nome: string;
    centroCusto: string;
};

type AssinaturasPendentesProps = {
    assinaturasPendentes: assinaturasPendentes[];
};

export default function AssinaturasPendentes({ assinaturasPendentes }: AssinaturasPendentesProps) {
    const columns: ColumnDef<assinaturasPendentes>[] = [
        {
            accessorKey: "usuario_matricula",
            header: "Matricula",
        },
        {
            accessorKey: "nome",
            header: "Nome",
        },
        {
            accessorKey: "centro_custo",
            header: "Centro de Custo",
        }
    ];

    function exportarExcel(data: assinaturasPendentes[]) {
        const dadosFormatados = data.map((item) => ({
            Matricula: item.matricula,
            Nome: item.nome,
            "Centro de Custo": item.centroCusto,
        }));

        const worksheet = XLSX.utils.json_to_sheet(dadosFormatados);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Assinaturas");

        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });

        const blob = new Blob([excelBuffer], {
            type: "application/octet-stream",
        });

        saveAs(blob, "assinaturas.xlsx");
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button className="bg-green-600" onClick={() => exportarExcel(assinaturasPendentes)}>
                    Exportar Excel
                </Button>
            </div>

            <DataTable columns={columns} data={assinaturasPendentes} />
        </div>
    )
}