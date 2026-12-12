import { AlertTriangle, Flame, Lightbulb, MapPin, Star, Timer, TrendingUp, Users } from "lucide-react";

const ICONS = {
  trend: [TrendingUp, "text-navy-600 bg-navy-50"],
  hotspot: [MapPin, "text-purple-600 bg-purple-50"],
  warning: [AlertTriangle, "text-amber-600 bg-amber-50"],
  critical: [Flame, "text-red-600 bg-red-50"],
  workload: [Users, "text-blue-600 bg-blue-50"],
  speed: [Timer, "text-slate-600 bg-slate-100"],
  rating: [Star, "text-gold-600 bg-amber-50"],
  info: [Lightbulb, "text-slate-600 bg-slate-100"],
};

export default function Insights({ items }) {
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((it, i) => {
        const [Icon, cls] = ICONS[it.type] || ICONS.info;
        return (
          <li key={i} className="flex gap-3 px-5 py-3 text-sm">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${cls}`}><Icon size={16} /></span>
            <p className="pt-1 text-slate-700">{it.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
