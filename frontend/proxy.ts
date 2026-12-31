import { NextRequest, NextResponse } from "next/server";
import { permissions } from "@/lib/permissions";

export default async function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const central = request.cookies.get("auth_token")?.value;

  if (token && !central && request.nextUrl.pathname !== "/api/auth/sso") {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("token");
    response.cookies.delete("user");
    return response;
  }
  const panelLogin = `https://painel-telecom.com/login?return_to=${encodeURIComponent("https://documentos.painel-telecom.com/api/auth/sso")}`;
  let centralLogin = "";
  try { const cp = central?.split(".")[1]; if (cp) centralLogin = JSON.parse(atob(cp.replace(/-/g, "+").replace(/_/g, "/")))["data"]?.login || ""; } catch {}
  let localMatricula = "";
  try { localMatricula = JSON.parse(decodeURIComponent(request.cookies.get("user")?.value || "{}"))?.matricula || ""; } catch {}
  if (token && centralLogin && localMatricula && String(centralLogin) !== String(localMatricula)) {
    const response = NextResponse.redirect(panelLogin);
    response.cookies.delete("token"); response.cookies.delete("user");
    return response;
  }

  if (request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(token ? new URL("/assinaturas", request.url) : panelLogin);
  }

  if (!token && central && request.nextUrl.pathname === "/") {
    return NextResponse.redirect(new URL("/api/auth/sso", request.url));
  }

  if (!token) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      throw new Error("Token inválido");
    }

    const payloadBase64 = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const payload = JSON.parse(atob(payloadBase64));

    if (payload.exp * 1000 < Date.now()) {
      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    const userCookie = request.cookies.get("user")?.value;
    const userPayload = userCookie
      ? JSON.parse(decodeURIComponent(userCookie))
      : null;

    if (!userPayload) {
      throw new Error("Cookie de usuário não encontrado");
    }

    const user = {
      is_admin: userPayload.role === "ADMIN",
      in_group: Boolean(userPayload.inGroup || payload.in_group),
    };

    const { pathname } = request.nextUrl;

    if (
      pathname.startsWith("/assinaturas/gerenciamento/documentos") &&
      !permissions.canViewDocuments(user)
    ) {
      return NextResponse.redirect(
        new URL("/assinaturas", request.url)
      );
    }

    if (
      pathname.startsWith("/assinaturas/gerenciamento/funcionarios") &&
      !permissions.canViewEmployees(user)
    ) {
      return NextResponse.redirect(
        new URL("/assinaturas", request.url)
      );
    }

    if (
      pathname.startsWith("/assinaturas/gerenciamento/grupos") &&
      !permissions.canViewGroups(user)
    ) {
      return NextResponse.redirect(
        new URL("/assinaturas", request.url)
      );
    }

    if (
      pathname.startsWith("/assinaturas/gerenciamento/assinaturas") &&
      !permissions.canViewSignatures(user)
    ) {
      return NextResponse.redirect(
        new URL("/assinaturas", request.url)
      );
    }
  } catch (err) {
    console.error(err);

    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/assinaturas/:path*"],
};