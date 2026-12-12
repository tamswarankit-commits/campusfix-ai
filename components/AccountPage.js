import { CalendarClock, GraduationCap, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { getDb } from "@/lib/db";
import { isMainAdmin } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { PageHeader } from "./ui";
import ChangePasswordForm from "./ChangePasswordForm";

// Shared "My Account" page for students and admins.
export default async function AccountPage({ session }) {
  const db = await getDb();
  const u = await db.getUserById(session.id);
  const rows = [
    [User, "Name", u.name],
    [Mail, "Email", u.email],
    ...(u.role === "student"
      ? [[GraduationCap, "Roll number", u.studentId], [GraduationCap, "Branch", u.branch || "-"]]
      : [[ShieldCheck, "Role", isMainAdmin(u) ? "Main admin" : "Admin"], [ShieldCheck, "Department", u.branch || "-"]]),
    [Phone, "Phone", u.phone || "-"],
    [CalendarClock, "Member since", shortDate(u.createdAt)],
  ];
  return (
    <>
      <PageHeader title="My Account" subtitle="Your profile details and password." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header"><h2 className="card-title">Profile</h2></div>
          <dl className="divide-y divide-slate-100">
            {rows.map(([Icon, label, value]) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3 text-sm">
                <Icon size={16} className="text-navy-500" />
                <dt className="w-32 text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ChangePasswordForm />
      </div>
    </>
  );
}
