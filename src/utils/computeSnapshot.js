import { toEndOfDayIST, parseTs } from "./dates";
import { deduplicate } from "./deduplicate";

// Deterministic data engine: IST time-travel + ID dedup + external filter
export function computeSnapshot(wb, asOfDate, campaignOverrides = {}) {
  const cutoff = toEndOfDayIST(asOfDate);

  const daily = deduplicate(wb["Daily Marketing"], "activity_id");
  const interactions = deduplicate(
    wb["Interest and Engagement"],
    "interaction_id",
  );
  const regs = deduplicate(wb["Registrations"], "registration_id");
  const regHist = deduplicate(wb["Registration History"], "history_id");
  const checkins = deduplicate(wb["Check-ins"], "event_id");

  const targetsList = Array.isArray(wb["Targets"]) ? wb["Targets"] : [];
  const activeTarget = targetsList
    .filter((t) => parseTs(t.effective_at) <= cutoff)
    .sort((a, b) => parseTs(b.effective_at) - parseTs(a.effective_at))
    .at(0) || {
    target_version: "No target active on selected date",
    identified_external_people_goal: 0,
    registration_goal: 0,
    unique_external_visitors_goal: 0,
    marketing_budget_inr: 0,
  };

  const peopleList = Array.isArray(wb["People"]) ? wb["People"] : [];
  const peopleMap = new Map();
  const peopleTypeCounts = {};
  const firstTouchCounts = {};

  for (const p of peopleList) {
    if (parseTs(p.first_seen_at) <= cutoff) {
      peopleMap.set(p.person_id, p);
      const pt = String(p.person_type || "unknown").toLowerCase();
      peopleTypeCounts[pt] = (peopleTypeCounts[pt] || 0) + 1;
      if (pt === "external") {
        const ft = String(p.first_touch_source || "unknown");
        firstTouchCounts[ft] = (firstTouchCounts[ft] || 0) + 1;
      }
    }
  }
  const externalPeople = Array.from(peopleMap.values()).filter(
    (p) => String(p.person_type).toLowerCase() === "external",
  );
  const nonExternalExcluded = peopleMap.size - externalPeople.length;

  const regBaseMap = new Map();
  for (const r of regs.clean) {
    if (parseTs(r.registered_at) <= cutoff) {
      regBaseMap.set(r.registration_id, r);
    }
  }

  const latestRegState = new Map();
  regHist.clean
    .filter((h) => parseTs(h.effective_at) <= cutoff)
    .sort((a, b) => parseTs(a.effective_at) - parseTs(b.effective_at))
    .forEach((h) => latestRegState.set(h.registration_id, h));

  const activeExternalRegistrants = new Set();
  const cancelledExternalRegistrants = new Set();
  const regStatusBreakdown = {};
  const regByCampaign = new Map();
  const allRegIds = new Set([...regBaseMap.keys(), ...latestRegState.keys()]);

  allRegIds.forEach((regId) => {
    const base = regBaseMap.get(regId) || {};
    const hist = latestRegState.get(regId) || {};
    const personId = hist.person_id || base.person_id;
    const person = peopleMap.get(personId);
    const isExternal = person
      ? String(person.person_type).toLowerCase() === "external"
      : false;
    const status = String(hist.status || "confirmed").toLowerCase();
    const isCancelled = ["cancelled", "withdrawn", "rejected"].includes(status);

    if (isExternal && personId) {
      regStatusBreakdown[status] = (regStatusBreakdown[status] || 0) + 1;
      if (isCancelled) {
        cancelledExternalRegistrants.add(personId);
      } else {
        activeExternalRegistrants.add(personId);
        const cmpId = hist.campaign_id || base.campaign_id || "UNATTRIBUTED";
        if (!regByCampaign.has(cmpId)) regByCampaign.set(cmpId, new Set());
        regByCampaign.get(cmpId).add(personId);
      }
    }
  });

  const verifiedExternalVisitors = new Set();
  const visitorsByCampaign = new Map();
  let nonExternalCheckinsExcluded = 0;
  let unverifiedCheckinsExcluded = 0;

  checkins.clean
    .filter((c) => parseTs(c.occurred_at) <= cutoff)
    .forEach((c) => {
      const person = peopleMap.get(c.person_id);
      const isExternal = person
        ? String(person.person_type).toLowerCase() === "external"
        : false;
      const resStr = String(c.result || "").toLowerCase();
      const verStr = String(c.verification || "").toLowerCase();
      // Verified = admitted AND verification "verified" (excludes denied/pending/unverified)
      const isVerified = resStr === "admitted" && verStr === "verified";

      if (!isExternal) {
        nonExternalCheckinsExcluded++;
        return;
      }
      if (!isVerified) {
        unverifiedCheckinsExcluded++;
        return;
      }
      if (c.person_id) {
        verifiedExternalVisitors.add(c.person_id);
        const cmpId =
          c.campaign_id ||
          regBaseMap.get(c.registration_id)?.campaign_id ||
          "UNATTRIBUTED";
        if (!visitorsByCampaign.has(cmpId))
          visitorsByCampaign.set(cmpId, new Set());
        visitorsByCampaign.get(cmpId).add(c.person_id);
      }
    });

  const validDaily = daily.clean.filter(
    (d) => toEndOfDayIST(d.activity_date) <= cutoff,
  );
  const dailyByCampaign = new Map();
  const spendByPlatform = {};

  let totalImpressions = 0;
  let totalClicks = 0;
  let cumulativeDailyReach = 0;
  let totalSessions = 0;
  let totalRegStarts = 0;
  let totalNetSpend = 0;

  validDaily.forEach((d) => {
    const cid = d.campaign_id || "UNATTRIBUTED";
    if (!dailyByCampaign.has(cid)) {
      dailyByCampaign.set(cid, {
        impressions: 0,
        clicks: 0,
        reach: 0,
        sessions: 0,
        regStarts: 0,
        spend: 0,
      });
    }
    const agg = dailyByCampaign.get(cid);
    const imp = Number(d.impressions || 0);
    const clk = Number(d.clicks || 0);
    const rch = Number(d.reported_reach || 0);
    const ses = Number(d.landing_page_sessions || 0);
    const rst = Number(d.registration_starts || 0);
    const spd = Number(d.marketing_spend_inr || 0);

    agg.impressions += imp;
    agg.clicks += clk;
    agg.reach += rch;
    agg.sessions += ses;
    agg.regStarts += rst;
    agg.spend += spd;

    const plat = d.platform || "Unknown";
    spendByPlatform[plat] = (spendByPlatform[plat] || 0) + spd;

    totalImpressions += imp;
    totalClicks += clk;
    cumulativeDailyReach += rch;
    totalSessions += ses;
    totalRegStarts += rst;
    totalNetSpend += spd;
  });

  const leadsByCampaign = new Map();
  externalPeople.forEach((p) => {
    const cid = p.first_campaign_id || "UNATTRIBUTED";
    leadsByCampaign.set(cid, (leadsByCampaign.get(cid) || 0) + 1);
  });

  const campaignsMeta = Array.isArray(wb["Campaigns"]) ? wb["Campaigns"] : [];
  const campaignRows = campaignsMeta.map((c) => {
    const override = campaignOverrides[c.campaign_id] || {};
    const m = dailyByCampaign.get(c.campaign_id) || {
      impressions: 0,
      clicks: 0,
      reach: 0,
      sessions: 0,
      regStarts: 0,
      spend: 0,
    };
    const spend =
      override.adjustedSpend !== undefined
        ? Number(override.adjustedSpend)
        : m.spend;
    const identified = leadsByCampaign.get(c.campaign_id) || 0;
    const registrants = regByCampaign.get(c.campaign_id)?.size || 0;
    const visitors = visitorsByCampaign.get(c.campaign_id)?.size || 0;
    const cpaVisitor = visitors > 0 ? Math.round(spend / visitors) : null;
    const regToVisitRate =
      registrants > 0 ? Math.round((visitors / registrants) * 100) : 0;

    const costPerRegistrant = registrants > 0 ? Math.round(spend / registrants) : null;
    const leadToRegRate =
      identified > 0 ? Math.round((registrants / identified) * 100) : 0;

    // Guardrails: Scale = cheap AND shows up; Kill/Fix = expensive or leaky with real spend
    let health = "Monitor";
    if (override.status === "Paused") health = "Paused";
    else if (visitors > 0 && cpaVisitor <= 120 && regToVisitRate >= 75)
      health = "Scale";
    else if (
      spend >= 30000 &&
      (visitors === 0 || cpaVisitor > 250 || regToVisitRate < 60)
    )
      health = "Kill / Fix";

    return {
      ...c,
      status: override.status || "Active",
      impressions: m.impressions,
      clicks: m.clicks,
      cumulativeDailyReach: m.reach,
      sessions: m.sessions,
      regStarts: m.regStarts,
      netSpendInr: spend,
      identifiedExternal: identified,
      registrants,
      verifiedVisitors: visitors,
      cpaVisitor,
      regToVisitRate,
      costPerRegistrant,
      leadToRegRate,
      health,
    };
  });

  const interactionEventCounts = {};
  const validInteractions = interactions.clean.filter(
    (i) => parseTs(i.occurred_at) <= cutoff,
  );
  validInteractions.forEach((i) => {
    const et = i.event_type || "unknown";
    interactionEventCounts[et] = (interactionEventCounts[et] || 0) + 1;
  });

  const eventList = Array.isArray(wb["Event"]) ? wb["Event"] : [];

  return {
    asOfDate,
    eventMeta: eventList.at(0) || {},
    activeTarget,
    funnel: {
      impressions: totalImpressions,
      clicks: totalClicks,
      cumulativeDailyReach,
      landingPageSessions: totalSessions,
      registrationStarts: totalRegStarts,
      identifiedInteractions: validInteractions.length,
      identifiedExternalPeople: externalPeople.length,
      distinctExternalRegistrants: activeExternalRegistrants.size,
      cancelledExternalRegistrants: cancelledExternalRegistrants.size,
      distinctVerifiedExternalVisitors: verifiedExternalVisitors.size,
      unattributedVerifiedVisitors:
        visitorsByCampaign.get("UNATTRIBUTED")?.size || 0,
    },
    breakdowns: {
      peopleTypeCounts,
      firstTouchCounts,
      regStatusBreakdown,
      interactionEventCounts,
      spendByPlatform,
    },
    unitEconomics: {
      netSpendInr: totalNetSpend,
      budgetRemainingInr:
        Number(activeTarget.marketing_budget_inr || 0) - totalNetSpend,
      costPerIdentifiedExternal: externalPeople.length
        ? Math.round(totalNetSpend / externalPeople.length)
        : null,
      costPerRegistrant: activeExternalRegistrants.size
        ? Math.round(totalNetSpend / activeExternalRegistrants.size)
        : null,
      costPerVerifiedVisitor: verifiedExternalVisitors.size
        ? Math.round(totalNetSpend / verifiedExternalVisitors.size)
        : null,
    },
    campaigns: campaignRows,
    hygiene: {
      duplicatesRemoved: {
        dailyMarketing: daily.dupes,
        interactions: interactions.dupes,
        registrations: regs.dupes,
        registrationHistory: regHist.dupes,
        checkins: checkins.dupes,
      },
      nonExternalPeopleExcluded: nonExternalExcluded,
      nonExternalCheckinsExcluded,
      unverifiedCheckinsExcluded,
    },
    docs: {
      readme: wb["Read me"] || [],
      fieldGuide: wb["Field guide"] || [],
    },
  };
}
