import { adminConfigured } from "@/lib/server/accounts";
import { json } from "@/lib/server/owner";

export async function GET() {
  return json({ configured: adminConfigured() });
}
