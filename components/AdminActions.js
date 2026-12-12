"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { CATEGORIES, DEPARTMENTS, PRIORITIES, STATUSES, CATEGORY_DEPARTMENT } from "@/lib/ai/constants";

const QUICK_NOTES = [
  "Complaint verified. Team assigned.",
  "Technician visited the location.",
  "Waiting for spare parts.",
  "Issue fixed. Please verify.",
];

export default function AdminActions({ complaint }) {
  const router = useRouter();
  const [form, setForm] = useState({
    status: complaint.status,
    priority: complaint.priority,
    category: complaint.category,
    department: complaint.department,
    note: "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm((f) => (k === "category" ? { ...f, category: value, department: CATEGORY_DEPARTMENT[value] } : { ...f, [k]: value }));
  };

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/complaints/${complaint.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setMsg({ type: "error", text: json.error || "Update failed." });
    setForm((f) => ({ ...f, note: "" }));
    setMsg({ type: "ok", text: "Complaint updated successfully." });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="card">
      <div className="card-header"><h2 className="card-title">Admin action</h2></div>
      <div className="space-y-4 p-5">
        <div>
          <label className="label">Status</label>
          <div className="grid grid-cols-2 gap-2">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setForm({ ...form, status: s })}
                className={`rounded-md border px-2 py-2 text-xs font-semibold ${form.status === s ? "border-navy-700 bg-navy-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Priority</label>
            <select className="input" value={form.priority} onChange={set("priority")}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
        </div>
        <div>
          <label className="label">Assign department</label>
          <select className="input" value={form.department} onChange={set("department")}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>
        </div>
        <div>
          <label className="label">Remark for student</label>
          <textarea className="input min-h-[80px]" value={form.note} onChange={set("note")} placeholder="Write an update the student will see…" />
          <div className="mt-2 flex flex-wrap gap-1">
            {QUICK_NOTES.map((n) => (
              <button type="button" key={n} onClick={() => setForm({ ...form, note: n })} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-200">{n}</button>
            ))}
          </div>
        </div>
        {msg && <p className={`rounded-md px-3 py-2 text-sm ${msg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
        <button className="btn-primary w-full" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save update
        </button>
      </div>
    </form>
  );
}
