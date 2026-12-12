import { getDb } from "@/lib/db";
import { CATEGORIES, STATUSES, PRIORITIES, DEPARTMENTS } from "@/lib/ai/constants";
import { ok, fail, handler, readJson, clean, toId } from "@/lib/api";

async function load(db, id, session) {
  const complaint = toId(id) ? await db.getComplaint(toId(id)) : null;
  if (!complaint) return { error: fail("Complaint not found.", 404) };
  if (session.role !== "admin" && complaint.userId !== session.id) return { error: fail("Not allowed.", 403) };
  return { complaint };
}

// GET /api/complaints/:id  -> one complaint with its status timeline
export const GET = handler(async (req, { session, params }) => {
  const db = await getDb();
  const { complaint, error } = await load(db, params.id, session);
  if (error) return error;
  return ok({ complaint, updates: await db.listUpdates(complaint.id) });
});

// PATCH /api/complaints/:id  (admin)  -> change status / priority / department / category + add a remark
export const PATCH = handler(
  async (req, { session, params }) => {
    const db = await getDb();
    const { complaint, error } = await load(db, params.id, session);
    if (error) return error;

    const body = await readJson(req);
    const patch = {};
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) return fail("Invalid status.");
      patch.status = body.status;
      if (body.status !== "Resolved") patch.resolvedAt = null;
      else if (complaint.status !== "Resolved") patch.resolvedAt = new Date();
    }
    if (body.priority !== undefined) {
      if (!PRIORITIES.includes(body.priority)) return fail("Invalid priority.");
      patch.priority = body.priority;
    }
    if (body.category !== undefined) {
      if (!CATEGORIES.includes(body.category)) return fail("Invalid category.");
      patch.category = body.category;
    }
    if (body.department !== undefined) {
      if (!DEPARTMENTS.includes(body.department)) return fail("Invalid department.");
      patch.department = body.department;
    }
    const note = clean(body.note, 1000);
    // Ignore fields that did not actually change.
    for (const key of ["status", "priority", "category", "department"]) {
      if (patch[key] !== undefined && patch[key] === complaint[key]) delete patch[key];
    }
    if (patch.status === undefined) delete patch.resolvedAt;
    if (!Object.keys(patch).length && !note) return fail("Nothing changed. Change a field or write a remark.");

    const updated = await db.updateComplaint(complaint.id, patch);

    const changes = [];
    if (patch.priority && patch.priority !== complaint.priority) changes.push(`priority → ${patch.priority}`);
    if (patch.category && patch.category !== complaint.category) changes.push(`category → ${patch.category}`);
    if (patch.department && patch.department !== complaint.department) changes.push(`assigned to ${patch.department}`);
    await db.addUpdate({
      complaintId: complaint.id,
      actorName: session.name,
      actorRole: "admin",
      status: updated.status,
      note: [note, changes.length ? `(${changes.join(", ")})` : ""].filter(Boolean).join(" ") || `Status changed to ${updated.status}.`,
    });
    return ok({ complaint: updated, updates: await db.listUpdates(complaint.id) });
  },
  { role: "admin" }
);
