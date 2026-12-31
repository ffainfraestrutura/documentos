"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { login, forgotPassword } from "@/services/server/auth";
import { toast } from "sonner";

export function useLogin() {
  const router = useRouter();

  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();

  const [forgotPending, forgotTransition] = useTransition();

  function handleLogin(usuario: string, senha: string) {
    if (isPending) return;

    setError("");

    startTransition(async () => {
      const result = await login(usuario, senha);

      if (!result.success) {
        const message = result.message ?? "Erro ao realizar login";

        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Login realizado com sucesso!");
      router.push("/assinaturas");
    });
  }

  function handleForgotPassword(matricula: string, cpf: string, senha: string, senhaConfirmation: string) {
    if (forgotPending) return;

    setError("");

    forgotTransition(async () => {
      const result = await forgotPassword(matricula, cpf, senha, senhaConfirmation);

      if (!result.success) {
        const message = result.message ?? "Erro ao realizar a alteração de senha";

        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Senha alterada com sucesso!");
    });
  }

  return {
    login: handleLogin,
    forgotPassword: handleForgotPassword,
    error,
    isPending,
    forgotPending
  };
}
