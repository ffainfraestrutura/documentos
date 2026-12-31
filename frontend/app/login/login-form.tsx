"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  User,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";

import logo from "@/public/logo.png";

import { useLogin } from "./hooks/use-login";

export default function LoginForm() {
  const {
    login,
    forgotPassword,
    error,
    isPending,
    forgotPending,
  } = useLogin();

  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    login(
      form.get("usuario") as string,
      form.get("senha") as string
    );
  }

  async function submitForgotPassword(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const formElement = e.currentTarget;
    const form = new FormData(formElement);

    const matricula = form.get("matricula") as string;
    const cpf = form.get("cpf") as string;
    const senha = form.get("senha") as string;
    const senhaConfirmation = form.get(
      "senha_confirmation"
    ) as string;

    setForgotError("");

    if (senha !== senhaConfirmation) {
      setForgotError("As senhas não conferem.");
      return;
    }

    try {
      await forgotPassword(
        matricula,
        cpf,
        senha,
        senhaConfirmation
      );

      // Executado APENAS se a requisição for bem-sucedida:
      formElement.reset();
      setShowForgotPassword(false);
      setForgotError("");
      setShowPassword(false);
    } catch (error) {
      // Mantém a tela aberta e exibe o erro para o usuário
      setForgotError(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar a senha."
      );
    }
  }

  function backToLogin() {
    setShowForgotPassword(false);
    setForgotError("");
    setForgotSuccess("");
    setShowPassword(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md p-8 shadow-lg">

        {!showForgotPassword ? (

          <form
            onSubmit={submit}
            className="space-y-6"
          >

            <div className="flex justify-center">
              <Image
                src={logo}
                alt="Logo"
                priority
                className="h-24 w-auto"
              />
            </div>

            <div>
              <p className="text-center text-2xl font-semibold">
                Login
              </p>

              <p className="text-center text-sm">
                Acesse sua conta no portal da FFA
              </p>
            </div>

            <Field>
              <FieldLabel>
                Usuário
              </FieldLabel>

              <div className="relative">
                <User
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                />

                <input
                  name="usuario"
                  placeholder="Sua matrícula"
                  className="w-full border-b p-3 pr-10"
                />
              </div>
            </Field>

            <Field>
              <FieldLabel>
                Senha
              </FieldLabel>

              <div className="relative">

                <input
                  name="senha"
                  type={showPassword ? "text" : "password"}
                  placeholder="Sua senha"
                  className="w-full border-b p-3 pr-10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </Field>

            {error && (
              <p className="text-center text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              disabled={isPending}
              className="w-full rounded-sm py-3 bg-blue-600 text-white"
            >
              <div className="flex justify-center gap-2">
                {isPending ? (
                  "Entrando..."
                ) : (
                  <>
                    Entrar
                    <LogIn size={18} />
                  </>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="w-full text-sm text-blue-600 hover:underline"
            >
              Esqueci minha senha
            </button>

          </form>

        ) : (

          <form
            onSubmit={submitForgotPassword}
            className="space-y-6"
          >

            <div className="flex justify-center">
              <Image
                src={logo}
                alt="Logo"
                priority
                className="h-20 w-auto"
              />
            </div>

            <div>
              <p className="text-center text-2xl font-semibold">
                Alterar senha
              </p>

              <p className="text-center text-sm text-gray-600">
                Informe seus dados para criar uma nova senha
              </p>
            </div>

            <Field>
              <FieldLabel>
                Matrícula
              </FieldLabel>

              <input
                name="matricula"
                required
                placeholder="Sua matrícula"
                className="w-full border-b p-3"
              />
            </Field>

            <Field>
              <FieldLabel>
                CPF
              </FieldLabel>

              <input
                name="cpf"
                required
                placeholder="Seu CPF"
                inputMode="numeric"
                className="w-full border-b p-3"
              />
            </Field>

            <Field>
              <FieldLabel>
                Nova senha
              </FieldLabel>

              <div className="relative">

                <input
                  name="senha"
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Nova senha"
                  className="w-full border-b p-3 pr-10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </Field>

            <Field>
              <FieldLabel>
                Confirmar nova senha
              </FieldLabel>

              <input
                name="senha_confirmation"
                required
                type={showPassword ? "text" : "password"}
                placeholder="Confirme sua nova senha"
                className="w-full border-b p-3"
              />
            </Field>

            {forgotError && (
              <p className="text-center text-sm text-red-600">
                {forgotError}
              </p>
            )}

            {forgotSuccess && (
              <p className="text-center text-sm text-green-600">
                {forgotSuccess}
              </p>
            )}

            <button
              disabled={forgotPending}
              className="w-full rounded-sm py-3 bg-blue-600 text-white"
            >
              <div className="flex justify-center gap-2">
                {forgotPending ? (
                  "Alterando..."
                ) : (
                  <>
                    Alterar senha
                    <KeyRound size={18} />
                  </>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={backToLogin}
              className="w-full flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={16} />
              Voltar para o login
            </button>

          </form>

        )}

      </Card>
    </div>
  );
}