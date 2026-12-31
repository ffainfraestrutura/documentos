"use server";

import { ApiClient } from "@/lib/api-client";
import { saveAuthCookies } from "@/lib/auth-cookies";

const api = new ApiClient();

interface LoginResponse {
  token: string;
  user: unknown;
}

export async function login(usuario: string, senha: string) {
  try {
    const data = await api.postJson<LoginResponse>("/login", {
      usuario,
      senha,
    });

    await saveAuthCookies(data.token, data.user);

    return {
      success: true,
      user: data.user,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Usuário ou senha incorretos",
    };
  }
}

export async function forgotPassword(matricula: string, cpf: string, senha: string, senhaConfirmation: string) {
  try {
    const data = await api.postJson("/forgot-password", {
      matricula,
      cpf,
      senha,
      senhaConfirmation,
    });

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Erro ao realizar a alteração de senha",
    };
  }
}


export async function me() {
  return api.get("/assinatura-documentos/me", {
    cache: "no-store",
  });
}
