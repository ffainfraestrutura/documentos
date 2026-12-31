import { cookies } from "next/headers";

import { hasRubrica } from "./rubricas";
import { fetchDocumentosPendentes } from "./documentos";

export interface HomePageData {
    user: any;
    pendentes: any[];
    hasRubricaAssinada: boolean;
    errorFromServer: string | null;
}

export async function getHomePageData(): Promise<HomePageData> {
    const cookieStore = await cookies();

    const userCookie = cookieStore.get("user");

    const user = userCookie
        ? JSON.parse(decodeURIComponent(userCookie.value))
        : null;

    let hasRubricaAssinada = false;

    try {
        const rubrica = await hasRubrica();

        hasRubricaAssinada = rubrica?.assinado == 1;
    } catch (error) {
        console.error("Erro ao buscar rubrica:", error);
    }

    let pendentes = [];
    let errorFromServer = null;

    try {
        pendentes = await fetchDocumentosPendentes();
    } catch (error) {
        errorFromServer =
            error instanceof Error ? error.message : String(error);
    }

    return {
        user,
        pendentes,
        hasRubricaAssinada,
        errorFromServer,
    };
}