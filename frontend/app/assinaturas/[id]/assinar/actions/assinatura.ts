"use server";

import { assinarDocumento } from "@/services/server/documentos";
import { fetchTermoAtivo } from "@/services/server/assinatura-termo";
import { AssinarDocumentoInput } from "@/types/assinatura";

export async function buscarTermoAction() {
  try {
    return await fetchTermoAtivo();
  } catch (error) {
    console.error("Erro na action de termo:", error);

    if (error instanceof Error) {
      try {
        const parsed = JSON.parse(error.message);
        throw new Error(parsed.message ?? "Erro ao buscar termo");
      } catch {
        throw error;
      }
    }

    throw new Error("Erro ao buscar termo");
  }
}

export async function assinarDocumentoAction(data: AssinarDocumentoInput) {
  try {
    return await assinarDocumento(data);
  } catch (error) {
    console.error("Erro na action de assinatura:", error);

    // Extrair mensagem de erro
    let errorMessage = "Erro ao processar assinatura";
    let statusCode = 500;

    if (error instanceof Error) {
      try {
        // Tentar parsear o JSON do erro
        const parsed = JSON.parse(error.message);
        errorMessage = parsed.message || errorMessage;
        statusCode = parsed.status || 500;
      } catch {
        // Se não for JSON, usar a mensagem diretamente
        errorMessage = error.message;
      }
    }

    // Retornar um objeto com status e mensagem em vez de lançar erro
    return {
      success: false,
      error: errorMessage,
      status: statusCode,
    };
  }
}
