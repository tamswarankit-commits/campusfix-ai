"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, Building2, Loader2, MapPin, Send, Sparkles, Tag } from "lucide-react";
import { PriorityBadge, ConfidenceBar } from "./ui";
import { CATEGORIES } from "@/lib/ai/constants";

const LOCATIONS = [
  "Academic Block", "Main Building", "Central Library", "Computer Lab", "Seminar Hall", "Lecture Hall",
  "Boys Hostel", "Girls Hostel", "Central Mess", "Canteen", "Main Gate", "Parking Area", "Sports Ground",
];

const EXAMPLES = [
  { title: "Wi-Fi not working", location: "Boys Hostel, Block C", description: "Wi-Fi has not been working on the 2nd floor since last night. We cannot submit online assignments." },
  { title: "Water leakage", location: "Academic Block, Ground floor washroom", description: "The tap in the washroom is leaking continuously and the floor is wet and slippery." },
  { title: "Sparks from socket", location: "Girls Hostel, Room 214", description: "Sparks and burning smell coming from the plug socket near the study table. It is dangerous." },
];

export default function ComplaintForm() {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", location: "", description: "" });
  const [analysis, setAnalysis] = useState(null);
  const [category, setCategory] = useState("");
  const [manualCategory, setManualCategory] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function analyze(data = form) {
    if ((data.title + data.description).trim().length < 10) return;
    setAnalyzing(true);
    const res = await fetch("/api/ai/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    setAnalyzing(false);
    if (res.ok) {
      setAnalysis(json.analysis);
      if (!manualCategory) setCategory(json.analysis.category);
    }
  }

  // Live AI: re-analyse 0.8 s after the student stops typing.
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => analyze(form), 800);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.title, form.description, form.location]);

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, category: category || undefined }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSubmitting(false);
      return setError(json.error || "Could not submit the complaint.");
    }
    router.push(`/complaints/${json.complaint.id}?new=1`);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={submit} className="card space-y-5 p-6 lg:col-span-3">
        <div>
          <label className="label">Complaint title</label>
          <input className="input" value={form.title} onChange={set("title")} placeholder="e.g. Fan not working in classroom" maxLength={150} required />
        </div>
        <div>
          <label className="label">Location</label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={16} />
            <input className="input pl-9" list="locations" value={form.location} onChange={set("location")} placeholder="Building, floor, room number" maxLength={150} required />
            <datalist id="locations">{LOCATIONS.map((l) => <option key={l} value={l} />)}</datalist>
          </div>
        </div>
        <div>
          <label className="label">Describe the problem</label>
          <textarea className="input min-h-[140px]" value={form.description} onChange={set("description")} placeholder="Explain what is wrong, since when, and how it affects students…" maxLength={2000} required />
          <p className="mt-1 text-right text-xs text-slate-400">{form.description.length}/2000</p>
        </div>

        <div>
          <label className="label">Category <span className="font-normal text-slate-400">(auto-selected by AI, you can change it)</span></label>
          <select className="input" value={category} onChange={(e) => { setCategory(e.target.value); setManualCategory(Boolean(e.target.value)); }}>
            <option value="">Let AI decide</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Compact AI result for phones (the full panel is shown on the right on bigger screens) */}
        {analysis && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-navy-100 bg-navy-50 px-3 py-2 text-xs text-navy-800 lg:hidden">
            <Brain size={14} className="text-gold-600" />
            <span className="font-semibold">AI:</span> {analysis.category}
            <PriorityBadge priority={analysis.priority} />
            <span>→ {analysis.department}</span>
          </div>
        )}

        {error && <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-1.5 text-xs">
            <span className="py-1 text-slate-500">Try an example:</span>
            {EXAMPLES.map((ex) => (
              <button type="button" key={ex.title} onClick={() => setForm(ex)} className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200">
                {ex.title}
              </button>
            ))}
          </div>
          <button className="btn-primary" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} Submit Complaint
          </button>
        </div>
      </form>

      {/* AI panel */}
      <div className="lg:col-span-2">
        <div className="card sticky top-24 overflow-hidden">
          <div className="flex items-center gap-2 bg-navy-800 px-5 py-3 text-white">
            <Brain size={18} className="text-gold-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wide">AI Analysis (live)</h2>
            {analyzing && <Loader2 size={16} className="ml-auto animate-spin text-navy-200" />}
          </div>
          {!analysis ? (
            <div className="p-6 text-center text-sm text-slate-500">
              <Sparkles className="mx-auto mb-2 text-gold-500" />
              Start typing your complaint. The AI will predict its category, priority and the department responsible.
            </div>
          ) : (
            <div className="space-y-4 p-5 text-sm">
              <Row icon={Tag} label="Predicted category">
                <p className="font-semibold text-slate-900">{analysis.category}</p>
                <ConfidenceBar value={analysis.confidence} />
              </Row>
              <Row icon={Sparkles} label="Priority">
                <PriorityBadge priority={analysis.priority} />
                <p className="mt-1 text-xs text-slate-500">{analysis.priorityReason}</p>
              </Row>
              <Row icon={Building2} label="Will be routed to">
                <p className="font-semibold text-slate-900">{analysis.department}</p>
              </Row>
              {analysis.alternatives?.length > 0 && (
                <div className="rounded-md bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase text-slate-500">Other possibilities</p>
                  {analysis.alternatives.map((a) => (
                    <div key={a.category} className="mt-1.5 flex items-center justify-between text-xs">
                      <span>{a.category}</span><span className="text-slate-500">{Math.round(a.confidence * 100)}%</span>
                    </div>
                  ))}
                </div>
              )}
              {analysis.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {analysis.keywords.map((k) => <span key={k} className="rounded bg-navy-50 px-2 py-0.5 text-xs text-navy-700">#{k}</span>)}
                </div>
              )}
              <p className="border-t border-slate-100 pt-3 text-xs text-slate-400">Engine: {analysis.source}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <Icon size={18} className="mt-0.5 shrink-0 text-navy-500" />
      <div className="flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}
