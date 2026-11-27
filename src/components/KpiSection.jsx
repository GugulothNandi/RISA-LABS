import { TrendingUp, Users, IndianRupee, CheckCircle2 } from "lucide-react";
import KpiCard from "./KpiCard";

export default function KpiSection({ snapshot }) {
  const { funnel, activeTarget, unitEconomics } = snapshot;
  const showUp = funnel.distinctExternalRegistrants
    ? Math.round(
        (funnel.distinctVerifiedExternalVisitors /
          funnel.distinctExternalRegistrants) *
          100,
      )
    : 0;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <KpiCard
        title="Identified External People"
        actual={funnel.identifiedExternalPeople}
        goal={activeTarget.identified_external_people_goal}
        sub={`From ${funnel.landingPageSessions.toLocaleString()} anon. sessions`}
        icon={<Users className="w-4 h-4 text-blue-600" />}
      />
      <KpiCard
        title="Active External Registrants"
        actual={funnel.distinctExternalRegistrants}
        goal={activeTarget.registration_goal}
        sub={`${funnel.cancelledExternalRegistrants} cancelled excluded`}
        icon={<TrendingUp className="w-4 h-4 text-indigo-600" />}
      />
      <KpiCard
        title="Verified External Visitors"
        actual={funnel.distinctVerifiedExternalVisitors}
        goal={activeTarget.unique_external_visitors_goal}
        sub={`Show-up: ${showUp}% of registrants`}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
      />
      <KpiCard
        title="Net Marketing Spend (INR)"
        actual={unitEconomics.netSpendInr}
        goal={activeTarget.marketing_budget_inr}
        isCurrency
        sub={`CAC/Visitor: ${unitEconomics.costPerVerifiedVisitor ? `₹${unitEconomics.costPerVerifiedVisitor}` : "N/A"}`}
        icon={<IndianRupee className="w-4 h-4 text-amber-600" />}
      />
    </section>
  );
}
