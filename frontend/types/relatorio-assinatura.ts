export type RelatorioAssinatura = {
    usuario_documento_id: number;
    matricula: string;
    nome: string;
    centro_custo: string | null;
    documento_id: number;
    documento: string;
    associado_em: string;
    assinatura_id: number | null;
    assinado_em: string | null;
};

export type LaravelPagination<T> = {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
};