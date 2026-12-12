import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Brain, Building2, CalendarClock, CheckCircle2, Copy, MapPin, Star, User } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { toId } from "@/lib/api";
import { isOverdue } from "@/lib/analytics";
import { formatDate, durationHours } from "@/lib/format";
import { StatusBadge, PriorityBadge, OverdueBadge, ConfidenceBar } from "@/components/ui";
import AdminActions from "@/components/AdminActions";
import FeedbackForm from "@/components/FeedbackForm";

const DOT = {
  Pending: "bg-amber-500",
  "In Progress": "bg-blue-500",
  Resolved: "bg-emerald-500",
  Rejected: "bg-slate-400",
};

export default async function ComplaintPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const session = await requireUser();
  const db = await getDb();
  const c = toId(id) ? await db.getComplaint(toId(id)) : null;
  if (!c || (session.role !== "admin" && c.userId !== session.id)) notFound();
  const updates = await db.listUpdates(c.id);
  const duplicate = c.duplicateOf ? await db.getComplaint(c.duplicateOf) : null;
  const isAdmin = session.role === "admin";
  const backHref = isAdmin ? "/admin/complaints" : "/dashboard";

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-sm text-navy-700 hover:underline">
        <ArrowLeft size={16} /> Back to {isAdmin ? "complaints" : "dashboard"}
      </Link>

      {sp?.new && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
          <div>
            <p className="font-semibold">Complaint submitted successfully! Your ticket number is {c.ticket}.</p>
            <p className="text-sm">The AI has sent it to <b>{c.department}</b>. You can track its progress on this page.</p>
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-sm font-semibold text-navy-600">{c.ticket}</p>
          <h1 className="font-serif text-2xl font-bold text-navy-900">{c.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={c.status} />
          <PriorityBadge priority={c.priority} />
          {isOverdue(c) && <OverdueBadge />}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Details */}
          <div className="card">
            <div className="card-header"><h2 className="card-title">Complaint details</h2></div>
            <div className="p-5">
              <p className="whitespace-pre-line text-slate-700">{c.description}</p>
              <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                <Info icon={MapPin} label="Location" value={c.location} />
                <Info icon={Building2} label="Department" value={c.department} />
                <Info icon={User} label="Raised by" value={`${c.userName}${c.studentId ? ` (${c.studentId})` : ""}`} />
                <Info icon={CalendarClock} label="Raised on" value={formatDate(c.createdAt)} />
                {c.resolvedAt && <Info icon={CheckCircle2} label="Resolved in" value={`${durationHours(c.createdAt, c.resolvedAt)} (${formatDate(c.resolvedAt)})`} />}
                {c.rating && (
                  <div className="flex gap-2.5">
                    <Star size={16} className="mt-0.5 text-gold-500" />
                    <div>
                      <dt className="text-xs uppercase text-slate-500">Student rating</dt>
                      <dd className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={15} className={n <= c.rating ? "fill-gold-500 text-gold-500" : "text-slate-300"} />)}
                      </dd>
                      {c.feedback && <dd className="text-xs italic text-slate-500">“{c.feedback}”</dd>}
                    </div>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Timeline */}
          <div className="card">
            <div className="card-header"><h2 className="card-title">Status timeline</h2></div>
            <ol className="relative space-y-6 p-5 pl-10">
              <span className="absolute bottom-6 left-[27px] top-6 w-px bg-slate-200" />
              {updates.map((u) => (
                <li key={u.id} className="relative">
                  <span className={`absolute -left-[22px] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white ${u.actorRole === "system" ? "bg-gold-500" : DOT[u.status]}`} />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={u.status} />
                    <span className="text-xs text-slate-500">{formatDate(u.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{u.note}</p>
                  <p className="text-xs text-slate-400">by {u.actorName}{u.actorRole === "system" ? " (automated)" : ` (${u.actorRole})`}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-6">
          {isAdmin && <AdminActions complaint={c} />}
          {!isAdmin && c.status === "Resolved" && !c.rating && <FeedbackForm complaintId={c.id} />}

          {/* AI card */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 bg-navy-800 px-5 py-3 text-white">
              <Brain size={18} className="text-gold-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wide">AI analysis</h2>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <div>
                <p className="text-xs uppercase text-slate-500">AI predicted category</p>
                <p className="font-semibold">{c.aiCategory}</p>
                <ConfidenceBar value={c.aiConfidence} />
                {c.aiCategory !== c.category && <p className="mt-1 text-xs text-amber-700">Changed to “{c.category}” by a human.</p>}
              </div>
              {c.aiSummary && (
                <div>
                  <p className="text-xs uppercase text-slate-500">Auto summary</p>
                  <p className="text-slate-700">{c.aiSummary}</p>
                </div>
              )}
              <div>
                <p className="text-xs uppercase text-slate-500">Priority reasoning</p>
                <p className="text-slate-700">{c.priorityReason}</p>
              </div>
              {duplicate && (
                <div className="rounded-md border border-purple-200 bg-purple-50 p-3 text-purple-800">
                  <p className="flex items-center gap-1 text-xs font-semibold uppercase"><Copy size={12} /> Possible duplicate</p>
                  <p className="mt-1 text-xs">
                    {isAdmin ? (
                      <>Similar to <Link href={`/complaints/${duplicate.id}`} className="font-semibold underline">{duplicate.ticket}</Link> – “{duplicate.title}” ({duplicate.status}).</>
                    ) : (
                      <>A similar issue ({duplicate.ticket}) was already reported and is {duplicate.status.toLowerCase()}. Your complaint helps show how many students are affected.</>
                    )}
                  </p>
                </div>
              )}
              <p className="border-t border-slate-100 pt-3 text-xs text-slate-400">Engine: {c.aiSource}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-2.5">
      <Icon size={16} className="mt-0.5 shrink-0 text-navy-500" />
      <div>
        <dt className="text-xs uppercase text-slate-500">{label}</dt>
        <dd className="font-medium text-slate-800">{value}</dd>
      </div>
    </div>
  );
}
