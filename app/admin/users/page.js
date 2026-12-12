import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Students – CampusFix AI" };

export default async function UsersPage() {
  await requireUser("admin");
  const db = await getDb();
  const users = await db.listUsers();
  const students = users.filter((u) => u.role === "student");

  return (
    <>
      <PageHeader title="Registered Students" subtitle={`${students.length} students registered on the portal.`} />
      <div className="card overflow-x-auto">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Student ID</th><th>Branch</th><th>Email</th><th>Phone</th><th>Complaints</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {students.map((u) => (
              <tr key={u.id}>
                <td className="font-medium">
                  {u.name}
                  {u.role === "admin" && <span className="badge ml-2 bg-gold-500 text-navy-900">Admin</span>}
                </td>
                <td className="font-mono text-xs">{u.studentId || "-"}</td>
                <td>{u.branch || "-"}</td>
                <td className="text-slate-600">{u.email}</td>
                <td className="text-slate-600">{u.phone || "-"}</td>
                <td><span className="badge bg-navy-50 text-navy-700">{u.complaintCount}</span></td>
                <td className="whitespace-nowrap text-xs text-slate-500">{shortDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
