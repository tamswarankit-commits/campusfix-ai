import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Logo from "./Logo";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-10 text-white lg:flex">
        <Link href="/"><Logo light size="lg" /></Link>
        <div>
          <h2 className="font-serif text-3xl font-bold leading-snug text-white">
            One portal for every campus problem.
          </h2>
          <p className="mt-3 max-w-md text-navy-200">
            Report an issue in plain words. Our AI reads it, picks the right category and priority, and sends it to the correct department.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-navy-100">
            {["AI category & priority detection", "Automatic department routing", "Live status tracking with timeline", "Analytics for faster resolution"].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckCircle2 size={18} className="text-gold-400" /> {t}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-navy-200">© {new Date().getFullYear()} CampusFix AI</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden"><Link href="/"><Logo /></Link></div>
          <div className="card p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-bold text-navy-900">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
