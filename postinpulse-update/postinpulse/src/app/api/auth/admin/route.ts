import { connection } from "next/server";
import { adminConfigured, adminSetupOpen } from "@/lib/server/accounts";
import { json } from "@/lib/server/owner";

export async function GET() {
  // Read the host's settings and the account table at request time, not during the build.
  await connection();
  let setupOpen = false;
  try {
    setupOpen = await adminSetupOpen();
  } catch (err) {
    console.error("GET /api/auth/admin failed", err);
  }
  return json({ configured: adminConfigured(), setupOpen });
}
