import { ShieldCheck } from "lucide-react";
import { getDb } from "@/lib/db";
import { requireUser, isMainAdmin, mainAdminEmail } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { AddAdminForm, RemoveAdminButton } from "@/components/AdminTeam";

export const metadata = { title: "Admin Team – CampusFix AI" };

export default async function AdminTeamPage() {
  const session = await requireUser("admin");
  const canManage = isMainAdmin(session);
  const db = await getDb();
  const admins = (await db.listUsers())
    .filter((u) => u.role === "admin")
    .sort((a, b) => Number(b.email === mainAdminEmail()) - Number(a.email === mainAdminEmail()));

  return (
    <>
      <PageHeader
        title="Admin Team"
        subtitle={canManage ? "Give staff members admin access to manage complaints, or remove it." : "People with admin access. Only the main admin can add or remove admins."}
      />
      <div className={`grid gap-6 ${canManage ? "xl:grid-cols-3" : ""}`}>
        <div className={`card overflow-x-auto ${canManage ? "xl:col-span-2" : ""}`}>
          <div className="card-header">
            <h2 className="card-title">Admins</h2>
            <span className="text-xs text-slate-500">{admins.length} account{admins.length === 1 ? "" : "s"}</span>
          </div>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Added</th>{canManage && <th></th>}</tr></thead>
            <tbody>
              {admins.map((a) => {
                const main = a.email === mainAdminEmail();
                return (
                  <tr key={a.id}>
                    <td className="font-medium">
                      {a.name}
                      {main && <span className="badge ml-2 bg-gold-500 text-navy-900"><ShieldCheck size={11} /> Main admin</span>}
                      {a.id === session.id && !main && <span className="badge ml-2 bg-navy-50 text-navy-700">You</span>}
                    </td>
                    <td className="text-slate-600">{a.email}</td>
                    <td>{a.branch || "-"}</td>
                    <td className="whitespace-nowrap text-xs text-slate-500">{shortDate(a.createdAt)}</td>
                    {canManage && <td className="text-right">{!main && <RemoveAdminButton id={a.id} name={a.name.split(" ")[0]} />}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {canManage && <AddAdminForm />}
      </div>
    </>
  );
}
