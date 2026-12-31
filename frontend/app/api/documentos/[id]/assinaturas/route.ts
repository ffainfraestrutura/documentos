import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/assinatura-documentos/documentos/${id}/assinaturas`,
    {
      headers: { Authorization: `Bearer ${token}` },
      // ⚠️ não usa NEXT_PUBLIC aqui
    }
  );

  const data = await response.json();

  return NextResponse.json(data);
}
