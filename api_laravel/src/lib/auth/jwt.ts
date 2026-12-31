import jwt from "jsonwebtoken";
import type { User, AuthPayload } from "@/types";
import { queryMainOne } from "@/lib/db/mysql";

const JWT_SECRET = process.env.JWT_SECRET ?? "";
const JWT_TTL = Number(process.env.JWT_TTL ?? 1440);

export function signToken(user: User): string {
  return jwt.sign({ sub: user.id_usuario }, JWT_SECRET, {
    expiresIn: JWT_TTL * 60,
    algorithm: "HS256",
  });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as AuthPayload;
}

export async function getUserFromToken(token: string): Promise<User | null> {
  try {
    const payload = verifyToken(token);
    const user = await queryMainOne<User>(
      `SELECT id_usuario, usuario, senha, matricula, nome, email, assinatura_documentos
       FROM bdcorp.tbusuario WHERE id_usuario = ? LIMIT 1`,
      [payload.sub]
    );
    if (!user) return null;
    return {
      ...user,
      role: user.assinatura_documentos === 2 ? "ADMIN" : "USER",
    };
  } catch {
    return null;
  }
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    return auth.slice(7);
  }
  const cookie = request.headers.get("cookie");
  if (cookie) {
    const match = cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

export async function requireAuth(request: Request): Promise<User> {
  const token = extractBearerToken(request);
  if (!token) {
    throw new AuthError("Token inválido");
  }
  const user = await getUserFromToken(token);
  if (!user) {
    throw new AuthError("Token inválido");
  }
  return user;
}

export class AuthError extends Error {
  status = 401;
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export async function withAuth(
  request: Request,
  handler: (user: User) => Promise<Response>
): Promise<Response> {
  try {
    const user = await requireAuth(request);
    return await handler(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ erro: error.message }, { status: 401 });
    }
    throw error;
  }
}
