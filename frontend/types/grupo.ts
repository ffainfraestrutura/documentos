export type Grupo = {
  id: number;
  nome: string;
  status: "ATIVO" | "INATIVO";
  created_at: string;
  updated_at: string;
};

export type GrupoInput = FormData;
