"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, ClipboardList, FilePlus2, KeyRound, LayoutDashboard, LogOut, Menu, UserCog, Users, X, ShieldCheck, GraduationCap,
} from "lucide-react";
import Logo from "./Logo";

const NAV = {
  student: [
    { href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/new", label: "Raise Complaint", icon: FilePlus2 },
    { href: "/dashboard/account", label: "My Account", icon: KeyRound },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/complaints", label: "Manage Complaints", icon: ClipboardList },
    { href: "/admin/analytics", label: "Analytics & AI", icon: BarChart3 },
    { href: "/admin/users", label: "Students", icon: Users },
    { href: "/admin/team", label: "Admin Team", icon: UserCog },
    { href: "/admin/account", label: "My Account", icon: KeyRound },
  ],
};

export default function AppShell({ user, dbMode, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = NAV[user.role] || NAV.student;

  const isActive = (href) =>
    href === "/admin" || href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 text-navy-100">
      <div className="border-b border-navy-800 px-5 py-5">
        <Link href="/"><Logo light /></Link>
      </div>
      <div className="px-5 pt-5 text-[11px] font-semibold uppercase tracking-widest text-navy-200/70">
        {user.role === "admin" ? "Administration" : "Student Portal"}
      </div>
      <nav className="mt-2 flex-1 space-y-1 px-3">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
              isActive(href) ? "bg-navy-700 text-white shadow-inner" : "text-navy-100 hover:bg-navy-800 hover:text-white"
            }`}
          >
            <Icon size={18} />
            {label}
            {isActive(href) && <span className="ml-auto h-2 w-2 rounded-full bg-gold-500" />}
          </Link>
        ))}
      </nav>
      <div className="m-3 rounded-md bg-navy-800 p-3 text-xs">
        <p className="font-semibold text-white">System status</p>
        <p className="mt-1 text-navy-200">
          Database: {dbMode === "postgres" ? "PostgreSQL" : "Demo (in-memory)"}
        </p>
        <p className="text-navy-200">AI engine: online</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <p className="hidden text-sm text-slate-500 sm:block">
              {user.role === "admin" ? "Campus Grievance Cell · Admin Panel" : "Campus Grievance Cell · Student Portal"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full ${user.role === "admin" ? "bg-gold-500 text-navy-900" : "bg-navy-100 text-navy-700"}`}>
                {user.role === "admin" ? <ShieldCheck size={18} /> : <GraduationCap size={18} />}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                <p className="text-xs capitalize text-slate-500">{user.role}</p>
              </div>
            </div>
            <button onClick={logout} className="btn-outline px-3 py-1.5" title="Log out">
              <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-center text-xs text-slate-500">
          CampusFix AI · Smart Campus Issue Reporting &amp; Resolution System
        </footer>
      </div>
    </div>
  );
}
