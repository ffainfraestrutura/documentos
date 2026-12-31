type BuildDocumentoFormDataParams = {
    titulo: string;
    descricao: string;
    grupoId: number;
    assinaturaRepLegal: boolean;
    matriculaRepLegal?: string;
    assinaturaFuncionario?: string;
    arquivo?: File | null;
};

export function buildDocumentoFormData({
    titulo,
    descricao,
    grupoId,
    assinaturaRepLegal,
    matriculaRepLegal,
    assinaturaFuncionario,
    arquivo,
}: BuildDocumentoFormDataParams) {
    const formData = new FormData();

    formData.append("titulo", titulo);
    formData.append("descricao", descricao);
    formData.append("grupo_id", String(grupoId));

    formData.append(
        "assinatura_rep_legal",
        assinaturaRepLegal ? "1" : "0"
    );

    if (
        assinaturaRepLegal &&
        matriculaRepLegal
    ) {
        formData.append(
            "matricula_rep_legal",
            matriculaRepLegal
        );
    }

    if (assinaturaFuncionario) {
        formData.append(
            "assinatura_funcionario",
            assinaturaFuncionario
        );
    }

    if (arquivo) {
        formData.append(
            "documento",
            arquivo
        );
    }

    return formData;
}