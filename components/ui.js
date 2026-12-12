// Small reusable UI pieces (badges, stat cards, headers).
import { AlertTriangle, ArrowDown, ArrowUp, Flame, Minus } from "lucide-react";

const STATUS_STYLE = {
  Pending: "bg-amber-100 text-amber-800 ring-1 ring-amber-200",
  "In Progress": "bg-blue-100 text-blue-800 ring-1 ring-blue-200",
  Resolved: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  Rejected: "bg-slate-200 text-slate-700 ring-1 ring-slate-300",
};

const PRIORITY_STYLE = {
  Critical: { cls: "bg-red-600 text-white", Icon: Flame },
  High: { cls: "bg-orange-100 text-orange-800 ring-1 ring-orange-200", Icon: ArrowUp },
  Medium: { cls: "bg-sky-50 text-sky-800 ring-1 ring-sky-200", Icon: Minus },
  Low: { cls: "bg-slate-100 text-slate-600 ring-1 ring-slate-200", Icon: ArrowDown },
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLE[status] || STATUS_STYLE.Pending}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const { cls, Icon } = PRIORITY_STYLE[priority] || PRIORITY_STYLE.Medium;
  return (
    <span className={`badge ${cls}`}>
      <Icon size={12} strokeWidth={2.5} />
      {priority}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="badge bg-red-50 text-red-700 ring-1 ring-red-200">
      <AlertTriangle size={12} /> Overdue
    </span>
  );
}

const ACCENTS = {
  navy: "border-l-navy-700 text-navy-700",
  amber: "border-l-amber-500 text-amber-600",
  blue: "border-l-blue-500 text-blue-600",
  green: "border-l-emerald-500 text-emerald-600",
  red: "border-l-red-500 text-red-600",
  slate: "border-l-slate-400 text-slate-500",
};

export function StatCard({ label, value, hint, icon: Icon, accent = "navy" }) {
  const a = ACCENTS[accent];
  return (
    <div className={`card border-l-4 ${a.split(" ")[0]} px-3.5 py-3 sm:px-5 sm:py-4`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase leading-tight tracking-wide text-slate-500 sm:text-xs">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{value}</p>
        </div>
        {Icon && <Icon className={`${a.split(" ")[1]} shrink-0`} size={22} strokeWidth={1.8} />}
      </div>
      {hint && <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-2xl font-bold text-navy-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="font-semibold text-slate-700">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function ConfidenceBar({ value }) {
  const pct = Math.round((value || 0) * 100);
  const color = pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-slate-600">{pct}%</span>
    </div>
  );
}
