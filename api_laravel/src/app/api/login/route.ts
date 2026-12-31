import { queryMainOne } from "@/lib/db/mysql";
import { signToken } from "@/lib/auth/jwt";
import { buildUserResponse, userInGroup } from "@/lib/services/documento.service";
import type { User } from "@/types";

export async function POST(request: Request) {
  const body = await request.json();
  const { usuario, senha } = body;

  if (!usuario || !senha) {
    return Response.json(
      { erro: "Credenciais inválidas" },
      { status: 401 }
    );
  }

  const user = await queryMainOne<User>(
    `SELECT id_usuario, usuario, senha, matricula, nome, email, assinatura_documentos
     FROM bdcorp.tbusuario WHERE usuario = ? LIMIT 1`,
    [usuario]
  );

  if (!user || user.senha !== senha) {
    return Response.json({ erro: "Credenciais inválidas" }, { status: 401 });
  }

  const role: User = {
    ...user,
    role: user.assinatura_documentos === 2 ? "ADMIN" : "USER",
  };

  const token = signToken(role);
  const inGroup = await userInGroup(role.matricula);

  const response = Response.json({
    token,
    user: buildUserResponse(role, inGroup),
  });

  response.headers.set(
    "Set-Cookie",
    `token=${token}; Path=/; Max-Age=${60 * 24 * 60}; HttpOnly; SameSite=Lax`
  );

  return response;
}
