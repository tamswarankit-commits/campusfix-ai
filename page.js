import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AuthLayout from "@/components/AuthLayout";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Register – CampusFix AI" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? "/admin" : "/dashboard");
  return (
    <AuthLayout title="Student registration" subtitle="Create your account using your college details.">
      <AuthForm mode="register" />
    </AuthLayout>
  );
}
