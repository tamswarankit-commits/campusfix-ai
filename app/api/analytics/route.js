import { getDb } from "@/lib/db";
import { buildAnalytics } from "@/lib/analytics";
import { ok, handler } from "@/lib/api";

// GET /api/analytics  (admin)  -> numbers, chart data and AI insights
export const GET = handler(
  async () => {
    const db = await getDb();
    return ok(buildAnalytics(await db.listComplaints()));
  },
  { role: "admin" }
);
