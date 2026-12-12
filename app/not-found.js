import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Logo />
      <h1 className="font-serif text-3xl font-bold text-navy-900">Page not found</h1>
      <p className="text-slate-500">The page or complaint you are looking for does not exist.</p>
      <Link href="/" className="btn-primary">Go to home</Link>
    </div>
  );
}
