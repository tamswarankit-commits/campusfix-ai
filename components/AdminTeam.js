"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import PasswordInput from "./PasswordInput";
import { DEPARTMENTS } from "@/lib/ai/constants";

// Form for the main admin to add a new admin / staff account.
export function AddAdminForm() {
  const router = useRouter();
  const empty = { name: "", email: "", password: "", department: "", phone: "" };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setMsg({ type: "error", text: json.error || "Could not add admin." });
    setMsg({ type: "ok", text: `${json.admin.name} can now log in with ${json.admin.email} and the password you set.` });
    setForm(empty);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card">
      <div className="card-header"><h2 className="card-title flex items-center gap-2"><UserPlus size={15} /> Add admin / staff</h2></div>
      <div className="space-y-4 p-5">
        <div>
          <label className="label">Full name</label>
          <input className="input" value={form.name} onChange={set("name")} placeholder="e.g. Prof. R. Kulkarni" required />
        </div>
        <div>
          <label className="label">Email (used to log in)</label>
          <input className="input" type="email" value={form.email} onChange={set("email")} placeholder="staff@college.edu" required />
        </div>
        <div>
          <label className="label">Temporary password</label>
          <PasswordInput value={form.password} onChange={set("password")} placeholder="At least 6 characters" minLength={6} autoComplete="new-password" />
          <p className="mt-1 text-xs text-slate-500">Share it with them; they can change it from My Account.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Department (optional)</label>
            <select className="input" value={form.department} onChange={set("department")}>
              <option value="">–</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Phone (optional)</label>
            <input className="input" value={form.phone} onChange={set("phone")} placeholder="Mobile number" />
          </div>
        </div>
        {msg && <p className={`rounded-md px-3 py-2 text-sm ${msg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
        <button className="btn-primary w-full" disabled={saving}>{saving ? <Loader2 className="animate-spin" size={16} /> : <UserPlus size={16} />} Give admin access</button>
      </div>
    </form>
  );
}

export function RemoveAdminButton({ id, name }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    const res = await fetch(`/api/admins/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(json.error || "Could not remove.");
    router.refresh();
  }

  if (error) return <span className="text-xs text-red-600">{error}</span>;
  if (!confirming)
    return (
      <button onClick={() => setConfirming(true)} className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
        <Trash2 size={13} /> Remove
      </button>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span className="text-slate-600">Remove {name}?</span>
      <button onClick={remove} disabled={busy} className="rounded bg-red-600 px-2 py-1 font-semibold text-white hover:bg-red-700">{busy ? "…" : "Yes"}</button>
      <button onClick={() => setConfirming(false)} className="rounded border border-slate-300 px-2 py-1 text-slate-600">No</button>
    </span>
  );
}
