import { analyzeComplaint } from "@/lib/ai/classifier";
import { ok, fail, handler, readJson, clean } from "@/lib/api";

// POST /api/ai/classify  -> live AI preview while the student types a complaint
export const POST = handler(async (req) => {
  const body = await readJson(req);
  const input = { title: clean(body.title, 150), description: clean(body.description), location: clean(body.location, 150) };
  if ((input.title + input.description).length < 5) return fail("Write a few words about the problem first.");
  return ok({ analysis: await analyzeComplaint(input) });
});
