import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-slate-500">
      <Loader2 className="animate-spin text-navy-600" size={22} /> Loading…
    </div>
  );
}
