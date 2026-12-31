import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const body = await request.json();
    console.log(body);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const response = await fetch(
      `${process.env.FFA_API_URL}/assinatura-documentos/documentos/${id}/formulario/respostas`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          // se usar Sanctum/JWT:
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body), // ✅ aqui corrigido
      },
    );
    const data = await response.json();
    console.log(data);
    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Erro interno na API intermediária" },
      { status: 500 },
    );
  }
}
