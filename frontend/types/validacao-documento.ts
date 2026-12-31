export interface ValidacaoDocumento {
  valido: boolean;

  documento: {
    titulo: string;
    tipo: string;
    hash_documento: string;
    hash_assinado: string;
  };

  assinatura: {
    matricula: string;
    assinado_em: string;
  };

  termo: {
    titulo: string;
    versao: string;
    conteudo: string;
    hash: string;
    aceito_em: string;
  };

  evidencias: {
    ip: string;

    dispositivo: {
      user_agent: string;
      idioma: string;
      timezone: string;
      resolucao: string | null;

      navegador: string | null;
      navegador_versao: string | null;

      sistema_operacional: string | null;
      sistema_operacional_versao: string | null;

      tipo: string | null;
      fabricante: string | null;
      modelo: string | null;
    };
  };

  validacoes: {
    documento_integridade: boolean;
    termo_integridade: boolean;
  };

  mensagem: string;
}