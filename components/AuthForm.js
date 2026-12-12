"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import PasswordInput from "./PasswordInput";

const BRANCHES = [
  "Computer Science", "Data Science", "Artificial Intelligence", "Electronics", "Electrical",
  "Mechanical", "Civil", "Information Technology", "Other",
];

export default function AuthForm({ mode }) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", password: "", studentId: "", branch: BRANCHES[0], phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error || "Something went wrong.");
    router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
    router.refresh();
  }

  function fillDemo(role) {
    setForm({
      ...form,
      email: role === "admin" ? "admin@campusfix.edu" : "student@campusfix.edu",
      password: role === "admin" ? "Admin@123" : "Student@123",
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {!isLogin && (
        <>
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.name} onChange={set("name")} placeholder="e.g. Swarankit Tamgade" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Roll / Student ID</label>
              <input className="input uppercase" value={form.studentId} onChange={set("studentId")} placeholder="BT24XX000" required />
            </div>
            <div>
              <label className="label">Branch</label>
              <select className="input" value={form.branch} onChange={set("branch")}>
                {BRANCHES.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>
        </>
      )}
      <div>
        <label className="label">Email address</label>
        <input className="input" type="email" value={form.email} onChange={set("email")} placeholder="you@college.edu" required />
      </div>
      {!isLogin && (
        <div>
          <label className="label">Phone (optional)</label>
          <input className="input" value={form.phone} onChange={set("phone")} placeholder="10-digit mobile number" />
        </div>
      )}
      <div>
        <label className="label">Password</label>
        <PasswordInput value={form.password} onChange={set("password")} placeholder={isLogin ? "Your password" : "At least 6 characters"} minLength={isLogin ? 1 : 6} autoComplete={isLogin ? "current-password" : "new-password"} />
      </div>

      {error && <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <button className="btn-primary w-full py-2.5" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" size={18} /> : isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
        {isLogin ? "Login" : "Create account"}
      </button>

      {isLogin ? (
        <>
          <div className="rounded-md border border-dashed border-navy-200 bg-navy-50 p-3 text-xs text-navy-800">
            <p className="mb-2 font-semibold">Demo accounts (for presentation)</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => fillDemo("student")} className="rounded border border-navy-200 bg-white px-2.5 py-1 font-medium hover:bg-navy-100">
                Fill student login
              </button>
              <button type="button" onClick={() => fillDemo("admin")} className="rounded border border-navy-200 bg-white px-2.5 py-1 font-medium hover:bg-navy-100">
                Fill admin login
              </button>
            </div>
          </div>
          <p className="text-center text-sm text-slate-600">
            New student? <Link href="/register" className="font-semibold text-navy-700 hover:underline">Register here</Link>
          </p>
        </>
      ) : (
        <p className="text-center text-sm text-slate-600">
          Already registered? <Link href="/login" className="font-semibold text-navy-700 hover:underline">Login</Link>
        </p>
      )}
    </form>
  );
}
