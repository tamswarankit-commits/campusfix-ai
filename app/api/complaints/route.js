import { getDb } from "@/lib/db";
import { analyzeComplaint, findDuplicate } from "@/lib/ai/classifier";
import { CATEGORIES, STATUSES, PRIORITIES, CATEGORY_DEPARTMENT } from "@/lib/ai/constants";
import { ok, fail, handler, readJson, clean } from "@/lib/api";

// GET /api/complaints  -> students get their own complaints, admins get all (with filters)
//   ?status=Pending&category=Electrical&priority=High&department=...&q=search
export const GET = handler(async (req, { session }) => {
  const sp = new URL(req.url).searchParams;
  const filters = {
    status: STATUSES.includes(sp.get("status")) ? sp.get("status") : undefined,
    category: CATEGORIES.includes(sp.get("category")) ? sp.get("category") : undefined,
    priority: PRIORITIES.includes(sp.get("priority")) ? sp.get("priority") : undefined,
    department: sp.get("department") || undefined,
    q: sp.get("q") || undefined,
  };
  if (session.role !== "admin") filters.userId = session.id;
  const db = await getDb();
  return ok({ complaints: await db.listComplaints(filters) });
});

// POST /api/complaints  -> submit a new complaint; AI decides category, priority & department
export const POST = handler(async (req, { session }) => {
  const body = await readJson(req);
  const title = clean(body.title, 150);
  const description = clean(body.description, 2000);
  const location = clean(body.location, 150);
  if (title.length < 5) return fail("Title must be at least 5 characters.");
  if (description.length < 15) return fail("Please describe the problem in at least 15 characters.");
  if (location.length < 2) return fail("Please mention where the problem is.");

  const ai = await analyzeComplaint({ title, description, location });

  // Student may override the AI category if it guessed wrong (we still store the AI guess).
  const category = CATEGORIES.includes(body.category) ? body.category : ai.category;
  const department = category === ai.category ? ai.department : CATEGORY_DEPARTMENT[category];

  const db = await getDb();
  const open = (await db.listComplaints({ category })).filter((c) => c.status === "Pending" || c.status === "In Progress");
  const duplicate = findDuplicate({ title, description, location, category }, open);

  const complaint = await db.createComplaint({
    userId: session.id,
    title,
    description,
    location,
    category,
    aiCategory: ai.category,
    aiConfidence: ai.confidence,
    aiSource: ai.source,
    aiSummary: ai.summary,
    priority: ai.priority,
    priorityReason: ai.priorityReason,
    department,
    status: "Pending",
    duplicateOf: duplicate?.id || null,
  });
  await db.addUpdate({
    complaintId: complaint.id,
    actorName: "CampusFix AI",
    actorRole: "system",
    status: "Pending",
    note: `Complaint registered. AI classified it as ${ai.category} (${Math.round(ai.confidence * 100)}% confidence), priority ${ai.priority}, routed to ${department}.${duplicate ? ` Possible duplicate of ${duplicate.ticket}.` : ""}`,
  });
  return ok({ complaint, analysis: ai, duplicate }, 201);
});
