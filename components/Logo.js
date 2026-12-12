import { Wrench } from "lucide-react";

export default function Logo({ light = false, size = "md" }) {
  const big = size === "lg";
  return (
    <div className="flex items-center gap-2.5">
      <span className={`flex items-center justify-center rounded-md bg-gold-500 text-navy-900 ${big ? "h-11 w-11" : "h-9 w-9"}`}>
        <Wrench size={big ? 22 : 18} strokeWidth={2.4} />
      </span>
      <span className="leading-tight">
        <span className={`block font-serif font-bold ${big ? "text-2xl" : "text-lg"} ${light ? "text-white" : "text-navy-900"}`}>
          CampusFix <span className="text-gold-500">AI</span>
        </span>
        <span className={`block text-[10px] uppercase tracking-[0.18em] ${light ? "text-navy-200" : "text-slate-500"}`}>
          Smart Campus Helpdesk
        </span>
      </span>
    </div>
  );
}
