import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock, Flame, Inbox, Loader, Sparkles, Timer } from "lucide-react";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { buildAnalytics, isOverdue } from "@/lib/analytics";
import { PageHeader, StatCard } from "@/components/ui";
import ComplaintTable from "@/components/ComplaintTable";
import Insights from "@/components/Insights";
import { CategoryBar, StatusPie } from "@/components/Charts";

export const metadata = { title: "Admin Overview – CampusFix AI" };

const RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export default async function AdminHome() {
  await requireUser("admin");
  const db = await getDb();
  const complaints = await db.listComplaints();
  const a = buildAnalytics(complaints);
  const s = a.stats;

  // Needs attention: open complaints, most urgent first, overdue ones on top.
  const attention = complaints
    .filter((c) => c.status === "Pending" || c.status === "In Progress")
    .sort(
      (x, y) =>
        Number(y.priority === "Critical") - Number(x.priority === "Critical") ||
        Number(isOverdue(y)) - Number(isOverdue(x)) ||
        RANK[x.priority] - RANK[y.priority]
    )
    .slice(0, 6);

  return (
    <>
      <PageHeader title="Admin Overview" subtitle="Live summary of all campus complaints.">
        <Link href="/admin/complaints?status=Pending" className="btn-primary">Review pending ({s.pending})</Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total complaints" value={s.total} icon={Inbox} accent="navy" hint={`${s.resolutionRate}% resolved`} />
        <StatCard label="Pending" value={s.pending} icon={Clock} accent="amber" />
        <StatCard label="In progress" value={s.inProgress} icon={Loader} accent="blue" />
        <StatCard label="Resolved" value={s.resolved} icon={CheckCircle2} accent="green" hint={s.avgRating ? `Avg. rating ${s.avgRating}/5` : undefined} />
        <StatCard label="Critical open" value={s.critical} icon={Flame} accent="red" hint="Safety-related" />
        <StatCard label="Overdue (SLA)" value={s.overdue} icon={AlertTriangle} accent="red" hint="Past target time" />
        <StatCard label="Avg. resolution" value={`${s.avgResolutionHours}h`} icon={Timer} accent="slate" />
        <StatCard label="AI accuracy" value={a.aiAccuracy !== null ? `${a.aiAccuracy}%` : "-"} icon={Sparkles} accent="navy" hint="AI category kept by admin" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="card-header"><h2 className="card-title">Complaints by category</h2></div>
          <div className="p-4"><CategoryBar data={a.byCategory} /></div>
        </div>
        <div className="card">
          <div className="card-header"><h2 className="card-title">Status split</h2></div>
          <div className="p-4"><StatusPie data={a.byStatus} /></div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="card-header">
            <h2 className="card-title">Needs attention</h2>
            <Link href="/admin/complaints" className="text-xs font-semibold text-navy-700 hover:underline">View all →</Link>
          </div>
          <ComplaintTable complaints={attention} emptyText="All caught up! No open complaints." />
        </div>
        <div className="card">
          <div className="card-header"><h2 className="card-title flex items-center gap-2"><Sparkles size={15} className="text-gold-500" /> AI insights</h2></div>
          <Insights items={a.insights} />
        </div>
      </div>
    </>
  );
}
