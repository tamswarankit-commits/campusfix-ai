import { Brain, Cpu, Gauge, MapPin, Sparkles } from "lucide-react";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { buildAnalytics } from "@/lib/analytics";
import { PageHeader, StatCard } from "@/components/ui";
import Insights from "@/components/Insights";
import { CategoryBar, DepartmentBar, PriorityBar, StatusPie, TrendLine } from "@/components/Charts";

export const metadata = { title: "Analytics – CampusFix AI" };

export default async function AnalyticsPage() {
  await requireUser("admin");
  const db = await getDb();
  const a = buildAnalytics(await db.listComplaints());
  const aiEngine = process.env.GEMINI_API_KEY ? "Gemini LLM + Naive Bayes" : "Naive Bayes ML";
  const maxHotspot = Math.max(1, ...a.hotspots.map((h) => h.value));

  return (
    <>
      <PageHeader title="Analytics & AI Insights" subtitle="Understand where problems happen and how quickly they are solved." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="AI engine" value={<span className="text-lg">{aiEngine}</span>} icon={Cpu} accent="navy" />
        <StatCard label="AI accuracy" value={a.aiAccuracy !== null ? `${a.aiAccuracy}%` : "-"} icon={Brain} accent="green" hint="Predictions kept unchanged by admin" />
        <StatCard label="Avg. AI confidence" value={a.avgConfidence !== null ? `${a.avgConfidence}%` : "-"} icon={Gauge} accent="blue" />
        <StatCard label="Resolution rate" value={`${a.stats.resolutionRate}%`} icon={Sparkles} accent="amber" hint={`Avg. ${a.stats.avgResolutionHours} hours to resolve`} />
      </div>

      <div className="card mt-6">
        <div className="card-header"><h2 className="card-title">Last 30 days – raised vs resolved</h2></div>
        <div className="p-4"><TrendLine data={a.trend} /></div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Complaints by category"><CategoryBar data={a.byCategory} /></Panel>
        <Panel title="Department workload"><DepartmentBar data={a.byDepartment} /></Panel>
        <Panel title="Priority distribution"><PriorityBar data={a.byPriority} /></Panel>
        <Panel title="Status split"><StatusPie data={a.byStatus} /></Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="card">
          <div className="card-header"><h2 className="card-title flex items-center gap-2"><MapPin size={15} /> Problem hotspots</h2></div>
          <ul className="space-y-3 p-5">
            {a.hotspots.map((h) => (
              <li key={h.name}>
                <div className="flex justify-between text-sm"><span className="font-medium">{h.name}</span><span className="text-slate-500">{h.value}</span></div>
                <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-gold-500" style={{ width: `${(h.value / maxHotspot) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <div className="card-header"><h2 className="card-title">Department performance</h2></div>
          <table className="table">
            <thead><tr><th>Department</th><th>Open</th><th>Avg. time</th></tr></thead>
            <tbody>
              {a.byDepartment.map((d) => (
                <tr key={d.name}><td className="font-medium">{d.name}</td><td>{d.open}</td><td>{d.avgHours !== null ? `${d.avgHours} h` : "-"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-header"><h2 className="card-title flex items-center gap-2"><Sparkles size={15} className="text-gold-500" /> AI insights</h2></div>
          <Insights items={a.insights} />
        </div>
      </div>
    </>
  );
}

function Panel({ title, children }) {
  return (
    <div className="card">
      <div className="card-header"><h2 className="card-title">{title}</h2></div>
      <div className="p-4">{children}</div>
    </div>
  );
}
