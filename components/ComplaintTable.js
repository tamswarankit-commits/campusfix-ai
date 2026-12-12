import Link from "next/link";
import { ChevronRight, Copy } from "lucide-react";
import { StatusBadge, PriorityBadge, OverdueBadge, EmptyState } from "./ui";
import { shortDate, timeAgo } from "@/lib/format";
import { isOverdue } from "@/lib/analytics";

export default function ComplaintTable({ complaints, showStudent = false, emptyText = "No complaints found." }) {
  if (!complaints.length) return <EmptyState title={emptyText} text="Try changing the filters or raise a new complaint." />;
  return (
    <>
      {/* Phones: one tappable card per complaint */}
      <ul className="divide-y divide-slate-100 sm:hidden">
        {complaints.map((c) => (
          <li key={c.id}>
            <Link href={`/complaints/${c.id}`} className="block px-4 py-3.5 active:bg-navy-50">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-navy-700">{c.ticket}</span>
                <span className="text-xs text-slate-400">{timeAgo(c.createdAt)}</span>
              </div>
              <p className="mt-1 font-medium text-slate-900">{c.title}</p>
              <p className="truncate text-xs text-slate-500">{c.location}{showStudent && c.userName ? ` · ${c.userName}` : ""}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
                {isOverdue(c) && <OverdueBadge />}
                {c.duplicateOf && <span className="badge bg-purple-50 text-purple-700 ring-1 ring-purple-200"><Copy size={11} /> Duplicate?</span>}
              </div>
              <p className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                <span>{c.category} → {c.department}</span>
                <ChevronRight size={16} className="text-navy-600" />
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {/* Tablets and computers: full table */}
      <div className="hidden overflow-x-auto sm:block">
      <table className="table">
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Complaint</th>
            {showStudent && <th>Student</th>}
            <th>Category / Dept.</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Raised</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => (
            <tr key={c.id}>
              <td className="whitespace-nowrap font-mono text-xs font-semibold text-navy-700">
                <Link href={`/complaints/${c.id}`} className="hover:underline">{c.ticket}</Link>
              </td>
              <td className="max-w-xs">
                <Link href={`/complaints/${c.id}`} className="font-medium text-slate-900 hover:text-navy-700">{c.title}</Link>
                <p className="truncate text-xs text-slate-500">{c.location}</p>
                {c.duplicateOf && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-purple-700"><Copy size={11} /> Possible duplicate</span>
                )}
              </td>
              {showStudent && (
                <td className="whitespace-nowrap">
                  <p className="font-medium">{c.userName}</p>
                  <p className="text-xs text-slate-500">{c.studentId}</p>
                </td>
              )}
              <td>
                <p className="font-medium">{c.category}</p>
                <p className="text-xs text-slate-500">{c.department}</p>
              </td>
              <td><PriorityBadge priority={c.priority} /></td>
              <td>
                <div className="flex flex-col items-start gap-1">
                  <StatusBadge status={c.status} />
                  {isOverdue(c) && <OverdueBadge />}
                </div>
              </td>
              <td className="whitespace-nowrap text-xs text-slate-600">
                {shortDate(c.createdAt)}
                <p className="text-slate-400">{timeAgo(c.createdAt)}</p>
              </td>
              <td>
                <Link href={`/complaints/${c.id}`} className="inline-flex items-center text-navy-700 hover:text-navy-900" aria-label="Open">
                  <ChevronRight size={18} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
