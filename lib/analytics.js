// Turns the complaint list into numbers and charts for the admin dashboard,
// plus simple "AI insights" written in plain English.
import { CATEGORIES, STATUSES, PRIORITIES, SLA_HOURS } from "./ai/constants.js";

const HOUR = 3600 * 1000;

export function isOverdue(c, now = Date.now()) {
  if (c.status === "Resolved" || c.status === "Rejected") return false;
  return now - new Date(c.createdAt).getTime() > (SLA_HOURS[c.priority] || 96) * HOUR;
}

export function summarize(complaints) {
  const count = (fn) => complaints.filter(fn).length;
  const resolved = complaints.filter((c) => c.status === "Resolved" && c.resolvedAt);
  const avgHours = resolved.length
    ? resolved.reduce((s, c) => s + (new Date(c.resolvedAt) - new Date(c.createdAt)) / HOUR, 0) / resolved.length
    : 0;
  const rated = complaints.filter((c) => c.rating);
  return {
    total: complaints.length,
    pending: count((c) => c.status === "Pending"),
    inProgress: count((c) => c.status === "In Progress"),
    resolved: count((c) => c.status === "Resolved"),
    rejected: count((c) => c.status === "Rejected"),
    critical: count((c) => c.priority === "Critical" && c.status !== "Resolved" && c.status !== "Rejected"),
    overdue: count((c) => isOverdue(c)),
    avgResolutionHours: Math.round(avgHours * 10) / 10,
    resolutionRate: complaints.length ? Math.round((count((c) => c.status === "Resolved") / complaints.length) * 100) : 0,
    avgRating: rated.length ? Math.round((rated.reduce((s, c) => s + c.rating, 0) / rated.length) * 10) / 10 : null,
  };
}

export function buildAnalytics(complaints) {
  const stats = summarize(complaints);

  const byCategory = CATEGORIES.map((name) => ({
    name,
    value: complaints.filter((c) => c.category === name).length,
  })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);

  const byStatus = STATUSES.map((name) => ({ name, value: complaints.filter((c) => c.status === name).length }));
  const byPriority = PRIORITIES.map((name) => ({ name, value: complaints.filter((c) => c.priority === name).length }));

  const deptMap = {};
  for (const c of complaints) {
    deptMap[c.department] ||= { name: c.department, open: 0, resolved: 0, hours: [] };
    const d = deptMap[c.department];
    if (c.status === "Resolved") {
      d.resolved++;
      if (c.resolvedAt) d.hours.push((new Date(c.resolvedAt) - new Date(c.createdAt)) / HOUR);
    } else if (c.status !== "Rejected") d.open++;
  }
  const byDepartment = Object.values(deptMap)
    .map((d) => ({
      name: d.name,
      open: d.open,
      resolved: d.resolved,
      avgHours: d.hours.length ? Math.round(d.hours.reduce((a, b) => a + b, 0) / d.hours.length) : null,
    }))
    .sort((a, b) => b.open + b.resolved - (a.open + a.resolved));

  // Complaints raised vs resolved per day for the last 30 days (Indian Standard Time).
  const IST = 5.5 * HOUR;
  const dayKey = (d) => new Date(new Date(d).getTime() + IST).toISOString().slice(0, 10);
  const raisedBy = {};
  const resolvedBy = {};
  for (const c of complaints) {
    raisedBy[dayKey(c.createdAt)] = (raisedBy[dayKey(c.createdAt)] || 0) + 1;
    if (c.resolvedAt) resolvedBy[dayKey(c.resolvedAt)] = (resolvedBy[dayKey(c.resolvedAt)] || 0) + 1;
  }
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const key = dayKey(Date.now() - i * 24 * HOUR);
    days.push({
      date: new Date(key + "T00:00:00Z").toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" }),
      raised: raisedBy[key] || 0,
      resolved: resolvedBy[key] || 0,
    });
  }

  // Locations with the most complaints ("hotspots").
  const locMap = {};
  for (const c of complaints) {
    const key = c.location.split(",")[0].trim();
    locMap[key] = (locMap[key] || 0) + 1;
  }
  const hotspots = Object.entries(locMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // AI model performance: how often the admin kept the AI's category.
  const withAi = complaints.filter((c) => c.aiCategory);
  const aiAccuracy = withAi.length
    ? Math.round((withAi.filter((c) => c.aiCategory === c.category).length / withAi.length) * 100)
    : null;
  const avgConfidence = withAi.length
    ? Math.round((withAi.reduce((s, c) => s + (c.aiConfidence || 0), 0) / withAi.length) * 100)
    : null;

  return { stats, byCategory, byStatus, byPriority, byDepartment, trend: days, hotspots, aiAccuracy, avgConfidence, insights: insights(complaints, stats, byCategory, byDepartment, hotspots) };
}

function insights(complaints, stats, byCategory, byDepartment, hotspots) {
  const list = [];
  const weekAgo = Date.now() - 7 * 24 * HOUR;
  const thisWeek = complaints.filter((c) => new Date(c.createdAt) >= weekAgo);
  if (thisWeek.length) {
    const counts = {};
    for (const c of thisWeek) counts[c.category] = (counts[c.category] || 0) + 1;
    const [top, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    list.push({ type: "trend", text: `"${top}" is the most reported issue this week (${n} of ${thisWeek.length} complaints).` });
  }
  if (hotspots[0] && hotspots[0].value > 1) {
    list.push({ type: "hotspot", text: `${hotspots[0].name} is a problem hotspot with ${hotspots[0].value} complaints. Consider a preventive inspection.` });
  }
  if (stats.overdue > 0) {
    list.push({ type: "warning", text: `${stats.overdue} complaint(s) have crossed their resolution deadline (SLA). Please follow up.` });
  }
  if (stats.critical > 0) {
    list.push({ type: "critical", text: `${stats.critical} critical safety complaint(s) are still open and need immediate attention.` });
  }
  const busiest = [...byDepartment].sort((a, b) => b.open - a.open)[0];
  if (busiest && busiest.open > 0) {
    list.push({ type: "workload", text: `${busiest.name} has the highest open workload (${busiest.open} complaints).` });
  }
  const slow = byDepartment.filter((d) => d.avgHours !== null).sort((a, b) => b.avgHours - a.avgHours)[0];
  if (slow) list.push({ type: "speed", text: `${slow.name} takes the longest to resolve issues (avg ${slow.avgHours} hours).` });
  if (stats.avgRating) list.push({ type: "rating", text: `Students rate the resolution service ${stats.avgRating}/5 on average.` });
  if (!list.length && byCategory.length === 0) list.push({ type: "info", text: "No complaints yet. Insights will appear as data comes in." });
  return list;
}
