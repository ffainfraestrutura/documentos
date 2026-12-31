import { queryMysql2, queryMysql2One } from "@/lib/db/mysql";
import type { Funcionario } from "@/types";

export async function findFuncionarioByMatricula(
  matricula: string
): Promise<Funcionario | null> {
  return queryMysql2One<Funcionario>(
    `SELECT idtbfuncionario, matricula, nome, cpf, email, status, cargo, ccusto, cidade, estado, dtadmissao, dtdemissao
     FROM bdcorp.tbfuncionario WHERE matricula = ? LIMIT 1`,
    [matricula]
  );
}

export async function listFuncionariosAtivos(): Promise<Funcionario[]> {
  return queryMysql2<Funcionario>(
    `SELECT idtbfuncionario, matricula, nome, ccusto
     FROM bdcorp.tbfuncionario
     WHERE status NOT IN ('Demitido', 'Afastado')`
  );
}

export async function listFuncionariosDisponiveis(
  excludeMatriculas: string[]
): Promise<Funcionario[]> {
  if (excludeMatriculas.length === 0) {
    return queryMysql2<Funcionario>(
      `SELECT matricula, nome FROM bdcorp.tbfuncionario
       WHERE nome <> '' AND status != 'Demitido'
       GROUP BY matricula, nome ORDER BY nome ASC`
    );
  }
  const placeholders = excludeMatriculas.map(() => "?").join(",");
  return queryMysql2<Funcionario>(
    `SELECT matricula, nome FROM bdcorp.tbfuncionario
     WHERE nome <> '' AND status != 'Demitido'
       AND matricula NOT IN (${placeholders})
     GROUP BY matricula, nome ORDER BY nome ASC`,
    excludeMatriculas
  );
}
