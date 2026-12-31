"use client";

import { useState } from "react";

export function useRubricasFiltros() {
  const [matricula, setMatricula] = useState("");
  const [nome, setNome] = useState("");
  const [assinado, setAssinado] = useState<"todos" | "sim" | "nao">("todos");

  const limpar = () => {
    setMatricula("");
    setNome("");
    setAssinado("todos");
  };

  return {
    matricula,
    nome,
    assinado,
    setMatricula,
    setNome,
    setAssinado,
    limpar,
  };
}
