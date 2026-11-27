export default function KpiCard({
  title,
  actual,
  goal,
  isCurrency = false,
  sub,
  icon,
}) {
  const pct = goal > 0 ? Math.min(100, Math.round((actual / goal) * 100)) : 0;
  const fmt = (v) =>
    isCurrency
      ? `₹${Number(v || 0).toLocaleString("en-IN")}`
      : Number(v || 0).toLocaleString("en-IN");

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{title}</span>
        {icon}
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-xl font-bold text-slate-900">{fmt(actual)}</span>
        <span className="text-xs text-slate-500">/ {fmt(goal)}</span>
      </div>
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-indigo-600 h-full rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-[11px] text-slate-500">{sub}</div>
    </div>
  );
}
