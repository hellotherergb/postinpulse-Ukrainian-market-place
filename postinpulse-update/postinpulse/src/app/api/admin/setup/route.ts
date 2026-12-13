import { connection } from "next/server";
import { adminSetupOpen, applySessionCookie, setupFirstAdmin } from "@/lib/server/accounts";
import { json } from "@/lib/server/owner";

export async function GET() {
  await connection();
  try {
    return json({ open: await adminSetupOpen() });
  } catch (err) {
    console.error("GET /api/admin/setup failed", err);
    return json({ error: "Сервіс тимчасово недоступний" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Некоректні дані" }, { status: 400 });
  }
  const input = (body && typeof body === "object" ? body : {}) as { phone?: unknown; password?: unknown };
  try {
    const result = await setupFirstAdmin({ phone: input.phone, password: input.password });
    if (!result.ok) return json({ error: result.error }, { status: result.status });
    await applySessionCookie(result.token);
    return json({ user: result.user }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/setup failed", err);
    return json({ error: "Не вдалося створити адміністратора" }, { status: 500 });
  }
}
