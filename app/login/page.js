import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AuthLayout from "@/components/AuthLayout";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Login – CampusFix AI" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? "/admin" : "/dashboard");
  return (
    <AuthLayout title="Welcome back" subtitle="Login to report and track campus issues.">
      <AuthForm mode="login" />
    </AuthLayout>
  );
}
