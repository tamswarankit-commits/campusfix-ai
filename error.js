"use client";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

// Friendly page shown if something fails while loading (e.g. database waking up).
export default function Error({ reset }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600"><AlertTriangle size={28} /></span>
      <h1 className="font-serif text-2xl font-bold text-navy-900">Something went wrong</h1>
      <p className="max-w-md text-slate-500">The server could not load this page. If the database was sleeping it may take a few seconds to wake up – please try again.</p>
      <div className="flex gap-2">
        <button onClick={() => reset()} className="btn-primary"><RotateCcw size={16} /> Try again</button>
        <Link href="/" className="btn-outline">Go to home</Link>
      </div>
    </div>
  );
}
