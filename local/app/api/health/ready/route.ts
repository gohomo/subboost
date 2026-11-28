import { json } from "@local/lib/http";
import { getDb } from "@local/lib/db";

export async function GET() {
  try {
    const db = getDb();
    await db.execute(db.raw.sql`SELECT 1`.affectedCount().build());
    return json({ ok: true, database: "ready" });
  } catch {
    return json({ ok: false, database: "unavailable" }, 503);
  }
}
