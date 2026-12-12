import { getDb, DB_MODE } from "@/lib/db";
import { ok } from "@/lib/api";

// GET /api/health  -> quick check that the server and database are working
export async function GET() {
  try {
    const db = await getDb();
    const total = (await db.listComplaints()).length;
    return ok({
      status: "ok",
      database: DB_MODE === "postgres" ? "PostgreSQL (connected)" : "In-memory demo database",
      ai: process.env.GEMINI_API_KEY ? "Gemini LLM + Naive Bayes fallback" : "Naive Bayes ML model (built-in)",
      complaints: total,
      time: new Date().toISOString(),
    });
  } catch (err) {
    return ok({ status: "error", database: DB_MODE, message: err.message }, 500);
  }
}
