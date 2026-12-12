// Server wrapper: checks login, then renders the sidebar layout.
import AppShell from "./AppShell";
import { requireUser } from "@/lib/auth";
import { DB_MODE } from "@/lib/db";

export default async function Shell({ role, children }) {
  const user = await requireUser(role);
  return <AppShell user={user} dbMode={DB_MODE}>{children}</AppShell>;
}
