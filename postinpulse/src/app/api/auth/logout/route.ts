import { applySessionCookie, logoutAccount, readCookie, SESSION_COOKIE } from "@/lib/server/accounts";
import { json } from "@/lib/server/owner";

export async function POST(request: Request) {
  try {
    await logoutAccount(readCookie(request, SESSION_COOKIE));
  } catch (err) {
    console.error("POST /api/auth/logout failed", err);
  }
  await applySessionCookie(null);
  return json({ ok: true });
}

export const GET = () => json({ error: "Метод не підтримується" }, { status: 405 });
