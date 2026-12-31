export interface User {
  id_usuario: number;
  usuario: string;
  senha: string;
  matricula: string;
  nome: string;
  email?: string;
  assinatura_documentos?: number;
  role: "ADMIN" | "USER";
}

export interface Grupo {
  id: number;
  nome: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface Documento {
  id: number;
  titulo: string;
  descricao?: string;
  grupo_id: number;
  documento: string;
  tipo: string;
  created_by: string;
  status: string;
  inactivated_at?: string | null;
  assinatura_rep_legal?: number;
  matricula_rep_legal?: string | null;
  tipo_abrangencia?: string;
  destinatario_matricula?: string | null;
  assinatura_funcionario?: number;
  created_at?: string;
  updated_at?: string;
  grupo?: Grupo;
  assinaturas_count?: number;
  usuarios_count?: number;
  created_by_nome?: string;
  preencher?: boolean;
  preenchido?: boolean;
}

export interface Assinatura {
  id: number;
  usuario_matricula: string;
  documento_id: number;
  imagem_assinatura: string;
  created_at?: string;
  updated_at?: string;
}

export interface UsuarioDocumento {
  id: number;
  documento_id: number;
  usuario_matricula: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  assinado?: boolean;
  assinatura?: Assinatura | null;
  documento?: Documento;
}

export interface Funcionario {
  idtbfuncionario?: number;
  matricula: string;
  nome: string;
  cpf?: string;
  email?: string;
  status?: string;
  cargo?: string;
  ccusto?: string;
  cidade?: string;
  estado?: string;
  dtadmissao?: string;
  dtdemissao?: string;
}

export interface AuthPayload {
  sub: number;
  iat?: number;
  exp?: number;
}
