import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const central = request.cookies.get("auth_token")?.value;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "documentos.painel-telecom.com";
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (!central) return NextResponse.redirect(`https://painel-telecom.com/login?return_to=${encodeURIComponent("https://documentos.painel-telecom.com/api/auth/sso")}`);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://documentos.api.painel-telecom.com/public/api/assinatura-documentos";
  const ssoUrl = apiUrl.replace(/\/assinatura-documentos\/?$/, "") + "/sso";
  const res = await fetch(ssoUrl, { headers: { cookie: `auth_token=${central}` }, cache: "no-store" });
  if (!res.ok) {
    return NextResponse.redirect(`${proto}://${host}/login?error=sso`);
  }
  const data = await res.json();
  const response = NextResponse.redirect(`${proto}://${host}/assinaturas`);
  const secure = request.nextUrl.protocol === "https:";
  response.cookies.set("token", data.token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 86400 });
  response.cookies.set("user", JSON.stringify(data.user), { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 86400 });
  return response;
}
