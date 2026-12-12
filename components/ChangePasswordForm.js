"use client";
import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import PasswordInput from "./PasswordInput";

export default function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    if (form.newPassword !== form.confirm) return setMsg({ type: "error", text: "New passwords do not match." });
    setSaving(true);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setMsg({ type: "error", text: json.error || "Could not change password." });
    setForm({ currentPassword: "", newPassword: "", confirm: "" });
    setMsg({ type: "ok", text: "Password changed successfully. Use the new password next time you log in." });
  }

  return (
    <form onSubmit={submit} className="card max-w-lg">
      <div className="card-header"><h2 className="card-title flex items-center gap-2"><KeyRound size={15} /> Change password</h2></div>
      <div className="space-y-4 p-5">
        <div>
          <label className="label">Current password</label>
          <PasswordInput value={form.currentPassword} onChange={set("currentPassword")} placeholder="Your current password" />
        </div>
        <div>
          <label className="label">New password</label>
          <PasswordInput value={form.newPassword} onChange={set("newPassword")} placeholder="At least 6 characters" minLength={6} autoComplete="new-password" />
        </div>
        <div>
          <label className="label">Confirm new password</label>
          <PasswordInput value={form.confirm} onChange={set("confirm")} placeholder="Type the new password again" minLength={6} autoComplete="new-password" />
        </div>
        {msg && <p className={`rounded-md px-3 py-2 text-sm ${msg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
        <button className="btn-primary" disabled={saving}>{saving && <Loader2 className="animate-spin" size={16} />} Update password</button>
      </div>
    </form>
  );
}
