import { getDb } from "@/lib/db";
import { ok, fail, handler, readJson, clean, toId } from "@/lib/api";

// POST /api/complaints/:id/feedback  -> student rates the resolution (1-5 stars)
export const POST = handler(async (req, { session, params }) => {
  const db = await getDb();
  const complaint = toId(params.id) ? await db.getComplaint(toId(params.id)) : null;
  if (!complaint) return fail("Complaint not found.", 404);
  if (complaint.userId !== session.id) return fail("Only the student who raised it can give feedback.", 403);
  if (complaint.status !== "Resolved") return fail("You can rate only after the complaint is resolved.");
  if (complaint.rating) return fail("You have already rated this complaint.");

  const body = await readJson(req);
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("Rating must be between 1 and 5.");
  const feedback = clean(body.feedback, 500) || null;

  const updated = await db.updateComplaint(complaint.id, { rating, feedback });
  await db.addUpdate({
    complaintId: complaint.id,
    actorName: session.name,
    actorRole: "student",
    status: complaint.status,
    note: `Student rated the resolution ${rating}/5.${feedback ? ` "${feedback}"` : ""}`,
  });
  return ok({ complaint: updated });
});
