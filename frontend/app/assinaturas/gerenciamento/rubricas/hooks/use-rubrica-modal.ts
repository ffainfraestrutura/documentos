"use client";

import { useState } from "react";

export function useRubricaModal() {
  const [open, setOpen] = useState(false);
  const [matricula, setMatricula] = useState<string | null>(null);

  const abrir = (matricula: string) => {
    setMatricula(matricula);
    setOpen(true);
  };

  const fechar = () => {
    setOpen(false);
    setMatricula(null);
  };

  return {
    open,
    matricula,
    abrir,
    fechar,
    setOpen,
  };
}
