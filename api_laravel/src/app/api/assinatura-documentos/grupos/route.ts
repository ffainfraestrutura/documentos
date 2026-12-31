import { withAuth } from "@/lib/auth/jwt";
import { executeMain, queryMain } from "@/lib/db/mysql";
import {
  isAdminGlobal,
  forbidden,
  json,
  noContent,
} from "@/lib/permissions";
import { getGrupoIdsForUser } from "@/lib/services/documento.service";
import type { Grupo } from "@/types";

export async function GET(request: Request) {
  return withAuth(request, async (user) => {
    if (!isAdminGlobal(user)) {
      return forbidden();
    }
    const gruposIds = await getGrupoIdsForUser(user.matricula);
    let grupos: Grupo[];
    if (user.role === "ADMIN") {
      grupos = await queryMain<Grupo>(
        "SELECT * FROM tbgrupo WHERE status = 'ATIVO'"
      );
    } else {
      if (gruposIds.length === 0) return json([]);
      const ph = gruposIds.map(() => "?").join(",");
      grupos = await queryMain<Grupo>(
        `SELECT * FROM tbgrupo WHERE status = 'ATIVO' AND id IN (${ph})`,
        gruposIds
      );
    }
    return json(grupos);
  });
}

export async function POST(request: Request) {
  return withAuth(request, async (user) => {
    if (!isAdminGlobal(user)) return forbidden();
    const body = await request.json();
    if (!body.nome) {
      return json({ erro: "nome é obrigatório" }, 400);
    }
    const result = await executeMain(
      "INSERT INTO tbgrupo (nome, status, created_at, updated_at) VALUES (?, 'ATIVO', NOW(), NOW())",
      [body.nome]
    );
    const grupo = await queryMain<Grupo>(
      "SELECT * FROM tbgrupo WHERE id = ?",
      [result.insertId]
    );
    return json({ success: true, data: grupo[0] }, 201);
  });
}
