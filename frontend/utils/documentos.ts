const DOCUMENTO_PUBLIC_URL =
    process.env.NEXT_PUBLIC_DOCUMENTO_URL;

export function getDocumentoPreviewUrl(
    id: number,
    matricula: string,
    historico: boolean
) {
    const tipo = historico
        ? "pdf"
        : "preview";

    return `${DOCUMENTO_PUBLIC_URL}/documentos/${id}/${tipo}/${matricula}`;
}

export function canSignDocumento(
    preencher?: boolean,
    preenchido?: boolean
) {
    return (
        (preencher && preenchido)
        || !preencher
    );
}