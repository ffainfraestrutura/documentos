import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {

  const { usuario, senha } = await req.json();
  const isHttps = req.nextUrl.protocol === "https:";

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, senha }),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json({ error: data.message || "Erro no login" }, { status: 401 });
  }

  const response = NextResponse.json({ user: data.user });

  response.cookies.set('token', data.token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
  });

  response.cookies.set('user', JSON.stringify(data.user), {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
  });

  return response;
}