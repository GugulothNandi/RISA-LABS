const HEALTH_STYLES = {
  Scale: "bg-emerald-100 text-emerald-800",
  "Kill / Fix": "bg-rose-100 text-rose-800",
  Paused: "bg-slate-200 text-slate-700",
};

export default function CampaignTable({ campaigns, onOverrideChange }) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <h2 className="font-bold text-sm text-slate-800">
          Campaign Diagnostics & Resource Allocation ({campaigns.length}{" "}
          Campaigns)
        </h2>
        <span className="text-xs text-slate-500">
          Edit spend or pause campaigns to simulate impact
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Campaign (Owner)</th>
              <th className="py-2.5 px-3">Channel</th>
              <th className="py-2.5 px-3">Net Spend (₹)</th>
              <th className="py-2.5 px-3">Ext. Leads</th>
              <th className="py-2.5 px-3">Registrants</th>
              <th className="py-2.5 px-3">Lead→Reg</th>
              <th className="py-2.5 px-3">Verified Visitors</th>
              <th className="py-2.5 px-3">Show-up</th>
              <th className="py-2.5 px-3">Cost/Visitor</th>
              <th className="py-2.5 px-3">Signal</th>
              <th className="py-2.5 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {campaigns.map((c) => (
              <tr key={c.campaign_id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900">
                    {c.campaign_name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {c.campaign_id} • {c.owner_name}
                  </div>
                </td>
                <td className="py-2.5 px-3">{c.channel}</td>
                <td className="py-2.5 px-3">
                  <input
                    type="number"
                    value={c.netSpendInr}
                    onChange={(e) =>
                      onOverrideChange(c.campaign_id, {
                        adjustedSpend: Number(e.target.value),
                      })
                    }
                    className="w-24 border border-slate-300 rounded px-1.5 py-1 text-xs font-medium"
                  />
                </td>
                <td className="py-2.5 px-3">{c.identifiedExternal}</td>
                <td className="py-2.5 px-3">{c.registrants}</td>
                <td className="py-2.5 px-3">{c.leadToRegRate}%</td>
                <td className="py-2.5 px-3 font-bold text-slate-900">
                  {c.verifiedVisitors}
                </td>
                <td className="py-2.5 px-3">{c.regToVisitRate}%</td>
                <td className="py-2.5 px-3">
                  {c.cpaVisitor ? `₹${c.cpaVisitor}` : "—"}
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      HEALTH_STYLES[c.health] || "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {c.health}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <select
                    value={c.status}
                    onChange={(e) =>
                      onOverrideChange(c.campaign_id, { status: e.target.value })
                    }
                    className="border border-slate-300 rounded px-1.5 py-1 text-xs bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Scaling">Scaling</option>
                    <option value="Paused">Paused</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
