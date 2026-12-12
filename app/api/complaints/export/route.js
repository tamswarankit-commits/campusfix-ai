import { getDb } from "@/lib/db";
import { handler } from "@/lib/api";

// Quote every cell; prefix cells starting with = + - @ so Excel never runs them as formulas.
const esc = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /api/complaints/export  (admin)  -> download complaints as a CSV (opens in Excel)
export const GET = handler(
  async (req) => {
    const sp = new URL(req.url).searchParams;
    const db = await getDb();
    const list = await db.listComplaints({
      status: sp.get("status") || undefined,
      category: sp.get("category") || undefined,
      priority: sp.get("priority") || undefined,
      department: sp.get("department") || undefined,
      q: sp.get("q") || undefined,
    });
    const header = ["Ticket", "Title", "Description", "Location", "Student", "Student ID", "Category", "AI Category", "AI Confidence", "Priority", "Department", "Status", "Rating", "Created At", "Resolved At"];
    const rows = list.map((c) => [
      c.ticket, c.title, c.description, c.location, c.userName, c.studentId, c.category, c.aiCategory,
      c.aiConfidence, c.priority, c.department, c.status, c.rating,
      new Date(c.createdAt).toISOString(), c.resolvedAt ? new Date(c.resolvedAt).toISOString() : "",
    ]);
    const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    return new Response("﻿" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="campusfix-complaints-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  },
  { role: "admin" }
);
