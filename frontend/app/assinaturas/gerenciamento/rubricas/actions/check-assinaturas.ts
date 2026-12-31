// actions/check-assinatura.ts
"use server";

import { ApiClient } from "@/lib/api-client";

type CheckAssinaturaResponse = {
    message: string;
    matricula: string;
    checked: number;
    checked_by: string;
    checked_by_nome: string;
};

export async function checkAssinatura(
    matricula: string
): Promise<CheckAssinaturaResponse> {
    const api = new ApiClient();

    return api.patch<CheckAssinaturaResponse>(
        `/assinatura-documentos/rubricas/${matricula}/check`
    );
}