export type Documento = {
    id: number,
    titulo: string,
    descricao: string | null,
    grupo_id: number,
    documento: string,
    status: "ATIVO" | "INATIVO",
    created_at: string,
    updated_at: string,
    inactivated_at?: string,
    created_by: string,
    assinaturas_count: number,
    usuarios_count: number,
    grupo: {
        id: number,
        nome: string,
        status: "ATIVO" | "INATIVO",
        created_at: string,
        updated_at: string
    }
}