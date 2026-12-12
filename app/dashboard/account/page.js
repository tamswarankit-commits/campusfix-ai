import { requireUser } from "@/lib/auth";
import AccountPage from "@/components/AccountPage";

export const metadata = { title: "My Account – CampusFix AI" };

export default async function StudentAccount() {
  const session = await requireUser("student");
  return <AccountPage session={session} />;
}
