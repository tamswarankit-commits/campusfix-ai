"use client";
// Chart components built with Recharts.
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const NAVY = "#244d84";
const GOLD = "#e0a028";
const STATUS_COLORS = { Pending: "#f59e0b", "In Progress": "#3b82f6", Resolved: "#10b981", Rejected: "#94a3b8" };
const PRIORITY_COLORS = { Low: "#94a3b8", Medium: "#38bdf8", High: "#f97316", Critical: "#dc2626" };

const axis = { fontSize: 11, fill: "#64748b" };
const tooltipStyle = { contentStyle: { borderRadius: 6, borderColor: "#e2e8f0", fontSize: 12 } };

export function CategoryBar({ data, height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" allowDecimals={false} tick={axis} />
        <YAxis type="category" dataKey="name" width={118} tick={{ ...axis, fontSize: 10 }} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "#eef3fa" }} />
        <Bar dataKey="value" name="Complaints" fill={NAVY} radius={[0, 4, 4, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPie({ data, height = 260 }) {
  const filtered = data.filter((d) => d.value > 0);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={filtered} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {filtered.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
        </Pie>
        <Tooltip {...tooltipStyle} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function PriorityBar({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={axis} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "#eef3fa" }} />
        <Bar dataKey="value" name="Complaints" radius={[4, 4, 0, 0]} barSize={36}>
          {data.map((d) => <Cell key={d.name} fill={PRIORITY_COLORS[d.name]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="date" tick={axis} interval={4} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip {...tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="linear" dataKey="raised" name="Raised" stroke={NAVY} strokeWidth={2} dot={false} />
        <Line type="linear" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DepartmentBar({ data, height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ ...axis, fontSize: 10 }} angle={-25} textAnchor="end" interval={0} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "#eef3fa" }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="open" name="Open" stackId="a" fill={GOLD} />
        <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
