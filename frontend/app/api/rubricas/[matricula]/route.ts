import { cookies } from "next/headers";

export async function GET(
  req: Request,
  context: { params: Promise<{ matricula: string }> }
) {
  const { matricula } = await context.params;
  return Response.json({
    matricula: matricula,
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ matricula: string }> }
) {
  const token = (await cookies()).get("token")?.value;
  const { matricula } = await context.params;
  if (!token) {
    return new Response("Não autenticado", { status: 401 });
  }

  const formData = await req.formData();

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/assinatura-documentos/rubricas/${matricula}`,
    {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );
  console.log(response);
  return response;
}
