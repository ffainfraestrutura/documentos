"use client";

import { useEffect, useState } from "react";
import { fetchFuncionarios } from "@/services/server/funcionarios";
import { fetchMeGrupos } from "@/services/server/grupos";
import type { Grupo } from "@/types/grupo";

export type Representante = {
    matricula: string;
    nome: string;
};

export function useDocumentoMetadata(open: boolean) {
    const [grupos, setGrupos] = useState<Grupo[]>([]);
    const [representantes, setRepresentantes] = useState<Representante[]>([]);

    const [loadingGrupos, setLoadingGrupos] =
        useState(false);

    const [loadingFuncionarios, setLoadingFuncionarios] =
        useState(false);

    useEffect(() => {
        if (!open) return;

        async function load() {
            try {
                setLoadingGrupos(true);
                setLoadingFuncionarios(true);

                const [gruposResponse, funcionariosResponse] =
                    await Promise.all([
                        fetchMeGrupos(),
                        fetchFuncionarios(),
                    ]);

                setGrupos(gruposResponse);
                setRepresentantes(funcionariosResponse);
            } finally {
                setLoadingGrupos(false);
                setLoadingFuncionarios(false);
            }
        }

        load();
    }, [open]);

    return {
        grupos,
        representantes,
        loadingGrupos,
        loadingFuncionarios,
    };
}
