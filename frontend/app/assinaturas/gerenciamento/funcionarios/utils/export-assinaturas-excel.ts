import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import { formatarData } from "@/utils/data";

import { AssinaturaRealizada } from "../hooks/use-assinaturas-realizadas";

export function exportarAssinaturasExcel(data: AssinaturaRealizada[]): void {
  const dadosFormatados = data.map((item) => ({
    Título: item.documento.titulo,
    Grupo: item.documento.grupo.nome,
    "Data Associação": formatarData(item.created_at),
    "Data Assinatura": formatarData(item.assinatura.created_at),
  }));

  const worksheet = XLSX.utils.json_to_sheet(dadosFormatados);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Assinaturas");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, "documentos_assinados.xlsx");
}
