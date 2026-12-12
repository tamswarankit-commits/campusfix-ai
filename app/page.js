import Link from "next/link";
import {
  ArrowRight, BarChart3, Bell, Brain, ClipboardCheck, Copy, Database, GitBranch, LayoutDashboard,
  Route, ShieldCheck, Sparkles, Timer,
} from "lucide-react";
import Logo from "@/components/Logo";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { summarize } from "@/lib/analytics";
import { CATEGORIES } from "@/lib/ai/constants";
import { PROJECT } from "@/lib/project";

export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: Brain, title: "AI Category Detection", text: "A Naive Bayes machine-learning model (plus optional Gemini LLM) reads the complaint and identifies its category with a confidence score." },
  { icon: Bell, title: "Smart Priority", text: "Urgent words like fire, sparks or no water are detected automatically so critical issues are handled first." },
  { icon: Route, title: "Auto Department Routing", text: "Each complaint goes straight to the responsible department – Electrical, IT Services, Housekeeping and more." },
  { icon: Copy, title: "Duplicate Detection", text: "Text-similarity checks flag complaints that report the same open problem, avoiding repeated work." },
  { icon: Timer, title: "Status Tracking & SLA", text: "Students follow every update on a timeline. Overdue complaints are highlighted for the admin." },
  { icon: BarChart3, title: "Analytics & AI Insights", text: "Charts for categories, departments, trends and hotspots, with insights written automatically." },
];

const STEPS = [
  { icon: ClipboardCheck, title: "Report", text: "Student logs in and describes the problem in simple words." },
  { icon: Sparkles, title: "AI Analysis", text: "AI predicts category, priority, department and checks duplicates." },
  { icon: LayoutDashboard, title: "Admin Action", text: "Admin assigns, updates status and adds remarks." },
  { icon: ShieldCheck, title: "Resolve & Rate", text: "Student gets the resolution and rates the service." },
];

export default async function Home() {
  let session = null;
  let stats = null;
  try {
    session = await getSession();
    const db = await getDb();
    stats = summarize(await db.listComplaints());
  } catch {
    stats = null; // landing page still works if the database is unreachable
  }
  const dashboardHref = session ? (session.role === "admin" ? "/admin" : "/dashboard") : null;

  return (
    <div className="bg-white">
      {/* Top bar */}
      <div className="bg-navy-900 text-xs text-navy-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-1.5">
          <span>{PROJECT.institute || "Campus Grievance Redressal Cell"}</span>
          <span className="hidden sm:inline">{PROJECT.domain}</span>
        </div>
      </div>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <nav className="flex items-center gap-2">
            {dashboardHref ? (
              <Link href={dashboardHref} className="btn-primary">Go to Dashboard <ArrowRight size={16} /></Link>
            ) : (
              <>
                <Link href="/login" className="btn-outline">Login</Link>
                <Link href="/register" className="btn-primary">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-navy-800 to-navy-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-400">
              <Sparkles size={14} /> AI-Powered Campus Helpdesk
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
              Report campus issues.<br />Let AI route them to the right team.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-navy-100">{PROJECT.tagline}. Broken fan, no Wi-Fi, leaking tap or unsafe area – raise it in seconds and track it until it is fixed.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={dashboardHref || "/register"} className="btn-gold px-6 py-3 text-base">
                {dashboardHref ? "Open Dashboard" : "Raise a Complaint"} <ArrowRight size={18} />
              </Link>
              {!dashboardHref && <Link href="/login" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">Admin Login</Link>}
            </div>
          </div>

          {/* Sample AI result card */}
          <div className="rounded-xl border border-white/10 bg-white p-5 text-slate-800 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Student writes</p>
            <p className="mt-1 rounded-md bg-slate-50 p-3 text-sm italic">"Sparks and burning smell from the switch board near my bed in Hostel A, room 112."</p>
            <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-700"><Brain size={14} /> AI analysis</p>
            <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md border border-slate-200 p-3"><dt className="text-xs text-slate-500">Category</dt><dd className="font-semibold">Electrical</dd></div>
              <div className="rounded-md border border-red-200 bg-red-50 p-3"><dt className="text-xs text-red-600">Priority</dt><dd className="font-semibold text-red-700">Critical</dd></div>
              <div className="rounded-md border border-slate-200 p-3"><dt className="text-xs text-slate-500">Routed to</dt><dd className="font-semibold">Electrical Maintenance</dd></div>
              <div className="rounded-md border border-slate-200 p-3"><dt className="text-xs text-slate-500">Confidence</dt><dd className="font-semibold">76%</dd></div>
            </dl>
          </div>
        </div>

        {stats && (
          <div className="border-t border-white/10 bg-navy-900/60">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 py-6 text-center sm:grid-cols-4">
              {[
                ["Complaints received", stats.total],
                ["Resolved", stats.resolved],
                ["Resolution rate", `${stats.resolutionRate}%`],
                ["Avg. resolution time", `${stats.avgResolutionHours} hrs`],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-2xl font-bold text-gold-400">{value}</p>
                  <p className="text-xs uppercase tracking-wide text-navy-200">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center font-serif text-3xl font-bold text-navy-900">What the system does</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-slate-500">A complete end-to-end platform: student portal, admin dashboard, AI engine, database and REST APIs.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-navy-50 text-navy-700"><Icon size={22} /></span>
              <h3 className="mt-4 font-semibold text-navy-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-center font-serif text-3xl font-bold text-navy-900">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="relative text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-700 text-white shadow"><Icon size={24} /></span>
                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-gold-600">Step {i + 1}</p>
                <h3 className="font-semibold text-navy-900">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <p className="text-center text-sm font-semibold uppercase tracking-wide text-slate-500">Complaint categories understood by the AI</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {CATEGORIES.map((c) => <span key={c} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700">{c}</span>)}
            </div>
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="text-center font-serif text-2xl font-bold text-navy-900">Technology stack</h2>
        <div className="mt-8 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            [LayoutDashboard, "Frontend", "Next.js 16, React 19, Tailwind CSS, Recharts"],
            [Database, "Backend & DB", "Next.js API routes (REST), PostgreSQL (Neon)"],
            [Brain, "AI / ML", "Naive Bayes text classifier, Google Gemini (optional)"],
            [GitBranch, "DevOps", "GitHub, GitHub Actions (CI tests), Vercel deployment"],
          ].map(([Icon, title, text]) => (
            <div key={title} className="flex gap-3 rounded-lg border border-slate-200 p-4">
              <Icon className="mt-0.5 shrink-0 text-gold-600" size={22} />
              <div><p className="font-semibold text-navy-900">{title}</p><p className="text-slate-600">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* About the project (for presentation) */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <h2 className="text-center font-serif text-2xl font-bold text-navy-900">About this project</h2>
          <div className="card mt-6 overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {[
                  ["Project title", `${PROJECT.name} – ${PROJECT.tagline}`],
                  ["Developed by", PROJECT.student],
                  ["Roll number", PROJECT.rollNo],
                  ["Activity", PROJECT.activity],
                  ["Domain", PROJECT.domain],
                  ...(PROJECT.institute ? [["Institute", PROJECT.institute]] : []),
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-slate-100 last:border-0">
                    <th className="w-44 bg-navy-50 px-5 py-3 text-left font-semibold text-navy-800">{k}</th>
                    <td className="px-5 py-3 text-slate-700">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <footer className="bg-navy-900 text-navy-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm md:flex-row md:items-center md:justify-between">
          <Logo light />
          <div className="md:text-right">
            <p className="text-white">Developed by <span className="font-semibold">{PROJECT.student}</span> ({PROJECT.rollNo})</p>
            <p className="text-xs">{PROJECT.activity}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
