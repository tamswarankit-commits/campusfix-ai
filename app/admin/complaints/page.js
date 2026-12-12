import Link from "next/link";
import { Download, Search } from "lucide-react";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, DEPARTMENTS, PRIORITIES, STATUSES } from "@/lib/ai/constants";
import { PageHeader } from "@/components/ui";
import ComplaintTable from "@/components/ComplaintTable";

export const metadata = { title: "Manage Complaints – CampusFix AI" };

const pick = (value, list) => (list.includes(value) ? value : undefined);

export default async function ManageComplaints({ searchParams }) {
  await requireUser("admin");
  const sp = await searchParams;
  const filters = {
    status: pick(sp?.status, STATUSES),
    category: pick(sp?.category, CATEGORIES),
    priority: pick(sp?.priority, PRIORITIES),
    department: pick(sp?.department, DEPARTMENTS),
    q: sp?.q ? String(sp.q).slice(0, 100) : undefined,
  };
  const db = await getDb();
  const complaints = await db.listComplaints(filters);
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();

  return (
    <>
      <PageHeader title="Manage Complaints" subtitle="Search, filter and act on every complaint raised on campus.">
        <a href={`/api/complaints/export${query ? `?${query}` : ""}`} className="btn-outline"><Download size={16} /> Export CSV</a>
      </PageHeader>

      {/* Filters use a normal GET form, so the URL can be bookmarked/shared */}
      <form className="card mb-6 grid gap-3 p-4 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={16} />
          <input name="q" defaultValue={filters.q} placeholder="Search title, location, student…" className="input pl-9" />
        </div>
        <Select name="status" value={filters.status} options={STATUSES} label="All statuses" />
        <Select name="priority" value={filters.priority} options={PRIORITIES} label="All priorities" />
        <Select name="category" value={filters.category} options={CATEGORIES} label="All categories" />
        <Select name="department" value={filters.department} options={DEPARTMENTS} label="All departments" />
        <div className="flex gap-2 md:col-span-6 md:justify-end">
          <Link href="/admin/complaints" className="btn-outline">Reset</Link>
          <button className="btn-primary">Apply filters</button>
        </div>
      </form>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Complaints</h2>
          <span className="text-xs text-slate-500">{complaints.length} result{complaints.length === 1 ? "" : "s"}</span>
        </div>
        <ComplaintTable complaints={complaints} showStudent />
      </div>
    </>
  );
}

function Select({ name, value, options, label }) {
  return (
    <select name={name} defaultValue={value || ""} className="input">
      <option value="">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}
