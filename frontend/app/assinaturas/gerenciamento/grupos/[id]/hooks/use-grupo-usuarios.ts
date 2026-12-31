"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  atribuirUsuarios,
  desatribuirUsuarios,
  fetchFuncionariosDisponiveis,
  fetchFuncionariosVinculados,
} from "@/services/server/grupos";

interface TransferItem {
  id: string;
  label: string;
}

function funcionarioToTransferItem(funcionario: any): TransferItem {
  const matricula = funcionario.matricula || funcionario.usuario_matricula;

  return {
    id: matricula,
    label: `${funcionario.nome} - (${matricula})`,
  };
}

interface UseGrupoUsuariosProps {
  id: string | number;
  disponiveis: any[];
  vinculados: any[];
}

export function useGrupoUsuarios({
  id,
  disponiveis,
  vinculados,
}: UseGrupoUsuariosProps) {
  const [left, setLeft] = useState<TransferItem[]>(
    disponiveis.map(funcionarioToTransferItem),
  );

  const [right, setRight] = useState<TransferItem[]>(
    vinculados.map(funcionarioToTransferItem),
  );

  const [isLoading, setIsLoading] = useState(false);

  const [atribuidos, setAtribuidos] = useState<string[]>([]);
  const [desatribuidos, setDesatribuidos] = useState<string[]>([]);

  async function reloadData() {
    try {
      setIsLoading(true);

      const [novosDisponiveis, novosVinculados]:any = await Promise.all([
        fetchFuncionariosDisponiveis(id),
        fetchFuncionariosVinculados(id),
      ]);

      setLeft(novosDisponiveis.map(funcionarioToTransferItem));

      setRight(novosVinculados.map(funcionarioToTransferItem));
    } catch (error) {
      console.error("Erro ao carregar dados:", error);

      toast.error("Não foi possível atualizar a lista de usuários.");
    } finally {
      setIsLoading(false);
    }
  }

  function registrarAtribuicao(matriculas: string[]) {
    setAtribuidos((prev) => [...new Set([...prev, ...matriculas])]);

    setDesatribuidos((prev) =>
      prev.filter((item) => !matriculas.includes(item)),
    );
  }

  function registrarDesatribuicao(matriculas: string[]) {
    setDesatribuidos((prev) => [...new Set([...prev, ...matriculas])]);

    setAtribuidos((prev) => prev.filter((item) => !matriculas.includes(item)));
  }

  async function aplicarAlteracoes() {
    try {
      if (atribuidos.length === 0 && desatribuidos.length === 0) {
        toast.warning("Nenhuma alteração foi feita.");
        return;
      }

      toast.success("Atualizando usuários do grupo...");

      if (atribuidos.length > 0) {
        await atribuirUsuarios(id, atribuidos);
      }

      if (desatribuidos.length > 0) {
        await desatribuirUsuarios(id, desatribuidos);
      }

      setAtribuidos([]);
      setDesatribuidos([]);

      await reloadData();

      toast.success("Usuários atualizados com sucesso.");
    } catch (error) {
      console.error("Erro ao aplicar alterações:", error);

      toast.error("Não foi possível atualizar os usuários.");
    }
  }

  return {
    left,
    right,
    isLoading,
    registrarAtribuicao,
    registrarDesatribuicao,
    aplicarAlteracoes,
  };
}
