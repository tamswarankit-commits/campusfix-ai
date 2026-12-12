import Link from "next/link";
import { CheckCircle2, Clock, FilePlus2, Inbox, Loader } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { summarize } from "@/lib/analytics";
import { PageHeader, StatCard, EmptyState } from "@/components/ui";
import ComplaintTable from "@/components/ComplaintTable";
import { STATUSES } from "@/lib/ai/constants";

export const metadata = { title: "My Dashboard – CampusFix AI" };

export default async function StudentDashboard({ searchParams }) {
  const session = await requireUser("student");
  const sp = await searchParams;
  const status = STATUSES.includes(sp?.status) ? sp.status : undefined;
  const db = await getDb();
  const all = await db.listComplaints({ userId: session.id });
  const list = status ? all.filter((c) => c.status === status) : all;
  const s = summarize(all);

  return (
    <>
      <PageHeader title={`Welcome, ${session.name.split(" ")[0]}`} subtitle="Track the complaints you have raised and their current status.">
        <Link href="/dashboard/new" className="btn-primary"><FilePlus2 size={16} /> Raise New Complaint</Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total raised" value={s.total} icon={Inbox} accent="navy" />
        <StatCard label="Pending" value={s.pending} icon={Clock} accent="amber" hint="Waiting for action" />
        <StatCard label="In progress" value={s.inProgress} icon={Loader} accent="blue" hint="Being worked on" />
        <StatCard label="Resolved" value={s.resolved} icon={CheckCircle2} accent="green" hint={s.avgRating ? `Your avg. rating ${s.avgRating}/5` : undefined} />
      </div>

      <div className="card mt-6">
        <div className="card-header flex-wrap gap-2">
          <h2 className="card-title">My complaints</h2>
          <div className="flex flex-wrap gap-1 text-xs">
            {[undefined, ...STATUSES].map((st) => (
              <Link
                key={st || "all"}
                href={st ? `/dashboard?status=${encodeURIComponent(st)}` : "/dashboard"}
                className={`rounded-full px-3 py-1 font-medium ${status === st ? "bg-navy-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {st || "All"}
              </Link>
            ))}
          </div>
        </div>
        {all.length === 0 ? (
          <EmptyState title="You have not raised any complaints yet." text="Facing a problem on campus? Report it and our AI will send it to the right department.">
            <Link href="/dashboard/new" className="btn-primary"><FilePlus2 size={16} /> Raise your first complaint</Link>
          </EmptyState>
        ) : (
          <ComplaintTable complaints={list} emptyText="No complaints with this status." />
        )}
      </div>
    </>
  );
}
