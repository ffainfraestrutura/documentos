import { ValidacaoDocumento } from "../../types/validacao-documento";
const baseUrl = process.env.FFA_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
export async function validarDocumento(
  uuid: string,
): Promise<ValidacaoDocumento> {
  const response = await fetch(
    `${baseUrl}/assinatura-documentos/validar-documento/${uuid}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.mensagem ?? "Documento inválido.");
  }

  return response.json();
}
