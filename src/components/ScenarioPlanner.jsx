import { useState } from "react";
import { simulate, HEADROOM } from "../utils/scenario";

export default function ScenarioPlanner({ snapshot, onCreateTask }) {
  const campaigns = snapshot.campaigns;
  const [from, setFrom] = useState("C02");
  const [to, setTo] = useState("C05");
  const [amount, setAmount] = useState(40000);
  const [efficiency, setEfficiency] = useState(0.6);

  const result = simulate({
    snapshot,
    moves: [{ from, to, amount }],
    efficiency,
  });
  const pct = (v) => `${Math.round(v * 100)}%`;
  const fromName = from === HEADROOM ? "unspent budget" : from;

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
      <div>
        <h2 className="font-bold text-sm text-slate-800">
          Budget Reallocation Simulator (projected outcome)
        </h2>
        <p className="text-[11px] text-slate-500">
          What-if only — not observed data. Added visitors = amount × efficiency
          ÷ target campaign's cost per visitor; lost visitors = amount ÷ source
          campaign's cost per visitor.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <label className="space-y-1">
          <span className="text-slate-500">Move from</span>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full border border-slate-300 rounded px-2 py-1 bg-white"
          >
            <option value={HEADROOM}>Unspent budget</option>
            {campaigns.map((c) => (
              <option key={c.campaign_id} value={c.campaign_id}>
                {c.campaign_id} {c.campaign_name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">Move to</span>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full border border-slate-300 rounded px-2 py-1 bg-white"
          >
            {campaigns.map((c) => (
              <option key={c.campaign_id} value={c.campaign_id}>
                {c.campaign_id} {c.campaign_name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">Amount (₹)</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full border border-slate-300 rounded px-2 py-1"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">
            Efficiency of new spend: {pct(efficiency)}
          </span>
          <input
            type="range"
            min="0.3"
            max="1"
            step="0.05"
            value={efficiency}
            onChange={(e) => setEfficiency(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <Stat label="Projected visitors" value={result.projVisitors.toLocaleString("en-IN")} />
        <Stat
          label="Change vs actual"
          value={`${result.delta >= 0 ? "+" : ""}${result.delta}`}
        />
        <Stat
          label="Projected CAC"
          value={result.projCac ? `₹${result.projCac}` : "—"}
        />
        <Stat label="vs visitor goal" value={`${result.vsGoalPct}%`} />
      </div>

      {result.overBudget && (
        <div className="text-xs text-rose-700 font-semibold">
          Over the approved budget by ₹
          {Math.abs(result.budgetLeft).toLocaleString("en-IN")}.
        </div>
      )}

      <button
        onClick={() =>
          onCreateTask({
            title: `Reallocate ₹${amount.toLocaleString("en-IN")} from ${fromName} to ${to} (simulated ${result.delta >= 0 ? "+" : ""}${result.delta} visitors at ${pct(efficiency)} efficiency)`,
            campaign_id: to,
            owner: campaigns.find((c) => c.campaign_id === to)?.owner_name || "Meera Iyer",
            deadline: "2025-04-11",
          })
        }
        className="text-xs bg-slate-900 text-white rounded-lg px-3 py-1.5 hover:bg-slate-800"
      >
        Turn this into a task
      </button>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <span className="text-slate-500 block">{label}</span>
      <strong className="text-sm">{value}</strong>
    </div>
  );
}
