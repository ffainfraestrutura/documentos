"use client";

import { useState } from "react";

import {
    createDocumento,
    createDocumentoIndividual,
    updateDocumento,
} from "@/services/server/documentos";

import { Documento } from "@/types/documento";

type Props = {
    documento?: Documento | null;
    isEdit?: boolean;
    individual?: boolean;
    matricula?: string;

    onSuccess?: () => void;
    onError?: (error: string) => void;
    onClose?: (open: boolean) => void;

    reset: () => void;
};

export function useDocumentoSubmit({
    documento,
    isEdit,
    individual,
    matricula,
    onSuccess,
    onError,
    onClose,
    reset,
}: Props) {
    const [loading, setLoading] = useState(false);

    async function submit(formData: FormData) {
        try {
            setLoading(true);

            let response;

            if (isEdit && documento) {
                response = await updateDocumento(
                    documento.id,
                    formData
                );
            } else if (individual) {
                if (!matricula) {
                    throw new Error(
                        "Matrícula não informada"
                    );
                }

                response =
                    await createDocumentoIndividual(
                        formData,
                        matricula
                    );
            } else {
                response =
                    await createDocumento(formData);
            }

            if (!response.success) {
                throw new Error(
                    isEdit
                        ? "Erro ao editar documento"
                        : "Erro ao criar documento"
                );
            }

            reset();

            onClose?.(false);

            onSuccess?.();

            return response;
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Erro ao salvar documento";

            onError?.(message);

            throw error;
        } finally {
            setLoading(false);
        }
    }

    return {
        loading,
        submit,
    };
}