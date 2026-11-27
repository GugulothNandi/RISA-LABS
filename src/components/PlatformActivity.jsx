export default function PlatformActivity({ funnel }) {
  const stats = [
    ["Impressions", funnel.impressions],
    ["Cum. Daily Reach", funnel.cumulativeDailyReach],
    ["Clicks", funnel.clicks],
    ["LP Sessions", funnel.landingPageSessions],
    ["Form Starts", funnel.registrationStarts],
  ];

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Anonymous Platform Activity (Non-Unique Across Days)
        </h2>
        <p className="text-[11px] text-slate-400">
          Per Field Guide: Daily platform reach is not deduplicated across days.
        </p>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        {stats.map(([label, value]) => (
          <div key={label}>
            <span className="text-slate-500 text-xs block">{label}</span>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
