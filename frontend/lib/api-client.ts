import "server-only";

import { cookies, headers } from "next/headers";

type ApiErrorPayload = {
  message?: string;
  error?: string;
};

// Mantém compatibilidade gradual com endpoints ainda sem contrato tipado.
type ApiResponse = Awaited<ReturnType<Response["json"]>>;

export class ApiClient {
  private readonly baseUrl =
    process.env.FFA_API_URL ?? process.env.NEXT_PUBLIC_API_URL;

  constructor() {
    if (!this.baseUrl) {
      throw new Error("FFA_API_URL não foi configurada");
    }
  }

  private buildUrl(path: string) {
    return `${this.baseUrl}${path}`;
  }

  private async getToken() {
    const cookieStore = await cookies();

    return cookieStore.get("token")?.value;
  }

  private async buildHeaders(headersInit?: HeadersInit): Promise<HeadersInit> {
    const token = await this.getToken();
    const requestHeaders = await headers();
    const forwardedFor =
      requestHeaders.get("x-forwarded-for") ?? requestHeaders.get("x-real-ip");

    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
      ...headersInit,
    };
  }

  private async parseResponse<T = ApiResponse>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");

    if (!contentType) {
      return null as T;
    }

    if (contentType.includes("application/json")) {
      return response.json() as Promise<T>;
    }

    return response.text() as T;
  }

  private async request<T = ApiResponse>(
    url: string,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(this.buildUrl(url), {
      ...options,
      headers: await this.buildHeaders(options?.headers),
    });

    await this.handleError(response);

    return this.parseResponse<T>(response);
  }

  get<T = ApiResponse>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>(url, options);
  }

  delete<T = ApiResponse>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>(url, { ...options, method: "DELETE" });
  }

  put<T = ApiResponse>(
    url: string,
    body?: BodyInit,
    options?: RequestInit,
  ): Promise<T> {
    return this.request<T>(url, { ...options, method: "PUT", body });
  }

  post<T = ApiResponse>(
    url: string,
    body?: BodyInit,
    options?: RequestInit,
  ): Promise<T> {
    return this.request<T>(url, { ...options, method: "POST", body });
  }

  async postJson<T>(
    url: string,
    data: unknown,
    options?: RequestInit,
  ): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      body: JSON.stringify(data),
    });
  }

  async patch<T = ApiResponse>(url: string, data?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(url, { ...options, method: "PATCH", headers: { "Content-Type": "application/json", ...options?.headers }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
  }

  private async handleError(response: Response) {
    if (response.ok) {
      return;
    }

    let message = `Erro HTTP ${response.status}`;

    try {
      const data = (await response.json()) as ApiErrorPayload;

      message = data.message ?? data.error ?? message;
    } catch {}

    throw new Error(message);
  }
}
