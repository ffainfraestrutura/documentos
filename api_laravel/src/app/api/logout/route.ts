import { withAuth } from "@/lib/auth/jwt";
import { buildUserResponse, userInGroup } from "@/lib/services/documento.service";

export async function POST(request: Request) {
  return withAuth(request, async (user) => {
    const inGroup = await userInGroup(user.matricula);
    return Response.json({ success: true });
  });
}
