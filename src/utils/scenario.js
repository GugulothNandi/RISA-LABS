// What-if budget reallocation. Transparent, first-order model:
//   visitors lost  = amount / current cost-per-visitor of the source campaign
//   visitors added = amount * efficiency / current cost-per-visitor of the target campaign
// `efficiency` (0-1) models diminishing returns on extra spend.
export const HEADROOM = "HEADROOM";

export function simulate({ snapshot, moves, efficiency }) {
  const byId = new Map(snapshot.campaigns.map((c) => [c.campaign_id, c]));
  const baseVisitors = snapshot.funnel.distinctVerifiedExternalVisitors;
  const baseSpend = snapshot.unitEconomics.netSpendInr;
  const budget = Number(snapshot.activeTarget.marketing_budget_inr || 0);
  const goal = Number(snapshot.activeTarget.unique_external_visitors_goal || 0);

  let visitors = baseVisitors;
  let spend = baseSpend;
  const lines = [];

  for (const m of moves) {
    const amt = Number(m.amount || 0);
    const to = byId.get(m.to);
    if (!amt || !to || !to.cpaVisitor) continue;
    let lost = 0;
    if (m.from === HEADROOM) {
      spend += amt;
    } else {
      const from = byId.get(m.from);
      if (!from || !from.cpaVisitor) continue;
      lost = amt / from.cpaVisitor;
    }
    const gained = (amt * efficiency) / to.cpaVisitor;
    visitors += gained - lost;
    lines.push({ ...m, lost: Math.round(lost), gained: Math.round(gained) });
  }

  const projVisitors = Math.round(visitors);
  return {
    lines,
    projVisitors,
    delta: projVisitors - baseVisitors,
    projSpend: spend,
    projCac: projVisitors ? Math.round(spend / projVisitors) : null,
    overBudget: spend > budget,
    budgetLeft: budget - spend,
    vsGoalPct: goal ? Math.round((projVisitors / goal) * 100) : 0,
  };
}
