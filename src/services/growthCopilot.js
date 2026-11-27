import { isValidGeminiKey } from "../utils/gemini";

// Questions the dataset cannot support -> refuse with the missing-field reason
const OUT_OF_SCOPE_CHECKS = [
  {
    match: /(unique reach|cross.?day reach|total unique people reached)/i,
    reason:
      "Cannot calculate globally unique reach across days: `Daily Marketing.reported_reach` is a daily platform metric and cross-day identity overlap is not supplied in the workbook.",
  },
  {
    match: /\b(gst|tax|taxes|invoice|vat)\b/i,
    reason:
      "Cannot answer tax or GST questions: per the Field Guide (`marketing_spend_inr`), tax is not modeled in this dataset.",
  },
  {
    match: /(causal|prove.*uplift|did email opens cause|incrementality)/i,
    reason:
      "Cannot establish causal uplift: campaign associations and email opens in `Registrations` and `Interest and Engagement` are observational relationships, not controlled holdout experiments.",
  },
  {
    match: /(weather|competitor|bank receipt|sponsor cash|ticket price)/i,
    reason:
      "The uploaded `Attendee Dataset.xlsx` contains event marketing, registration, and check-in tables only—it has no data on external weather, competitor events, ticket prices, or sponsorship bank receipts.",
  },
];

// Valid Gemini model names, tried in order
const GEMINI_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
];

function buildSystemPrompt(snapshot, tasks) {
  return `You are the RISA Growth Analyst & Copilot for CampusFest 2025 (Bengaluru).
STRICT RULES:
1. Answer ONLY using the live JSON snapshot and tasks provided below. Never invent external facts.
2. Always distinguish [Observed Data] from [Targets/Plans].
3. Remember: reported_reach is non-unique across days; tax/GST is not modeled; targets apply ONLY to external visitors (person_type='external'); spend is net debits minus credits (including negative vendor credits).
4. If the data cannot support an answer, explicitly say so and cite the missing field/table.
5. If the user asks to create a task or adjust/pause a campaign budget, append a JSON block at the very end wrapped in <ACTION>...</ACTION>:
   {"type":"CREATE_TASK","title":"...","campaign_id":"...","owner":"...","deadline":"2025-04-08"}
   OR {"type":"UPDATE_CAMPAIGN","campaign_id":"...","status":"Paused","adjustedSpend":200000}

LIVE SNAPSHOT AS OF ${snapshot.asOfDate} (Asia/Kolkata):
${JSON.stringify({
  activeTarget: snapshot.activeTarget,
  funnel: snapshot.funnel,
  breakdowns: snapshot.breakdowns,
  unitEconomics: snapshot.unitEconomics,
  campaigns: snapshot.campaigns,
  hygiene: snapshot.hygiene,
  tasks,
  readme: snapshot.docs.readme,
  fieldGuide: snapshot.docs.fieldGuide,
  scenarioNote:
    "Budget simulations are user what-ifs, not observed data. Observed numbers come from the workbook only.",
})}`;
}

// Returns { text } on success or { error } with the real failure reason
async function callGemini({ cleanKey, systemPrompt, recentHistory, question }) {
  const errors = [];

  for (const modelName of GEMINI_MODELS) {
    const apiUrl = new URL(
      `/v1beta/models/${modelName}:generateContent`,
      "https://" + "generativelanguage." + "googleapis.com",
    );
    apiUrl.searchParams.set("key", cleanKey);

    const res = await fetch(apiUrl.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [
          ...recentHistory,
          { role: "user", parts: [{ text: question }] },
        ],
      }),
    });
    const data = await res.json();

    if (data?.error) {
      errors.push(`${modelName}: ${data.error.message}`);
      continue;
    }
    const text = data?.candidates?.at(0)?.content?.parts?.at(0)?.text;
    if (text) return { text };
    errors.push(`${modelName}: empty response`);
  }

  return { error: errors.join("\n") || "No response" };
}

function parseAction(rawText) {
  const actionMatch = rawText.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
  let proposedAction = null;
  if (actionMatch) {
    try {
      proposedAction = JSON.parse(actionMatch.at(1).trim());
    } catch (_) {}
  }
  return {
    reply: rawText.replace(/<ACTION>[\s\S]*?<\/ACTION>/g, "").trim(),
    proposedAction,
  };
}

function localFallback(question, snapshot) {
  const q = question.toLowerCase();

  if (
    q.includes("create task") ||
    q.includes("assign") ||
    q.includes("pause")
  ) {
    const worst = [...snapshot.campaigns]
      .sort((a, b) => b.netSpendInr - a.netSpendInr)
      .at(0);
    if (q.includes("pause") && worst) {
      return {
        reply: `Based on live data as of **${snapshot.asOfDate} IST**, **${worst.campaign_name} (${worst.campaign_id})** has the highest net spend (**₹${worst.netSpendInr.toLocaleString("en-IN")}**) with **${worst.verifiedVisitors}** verified external visitors. Confirm below to pause it:`,
        proposedAction: {
          type: "UPDATE_CAMPAIGN",
          campaign_id: worst.campaign_id,
          campaign_name: worst.campaign_name,
          status: "Paused",
        },
      };
    }
    const defaultCmp = snapshot.campaigns.at(0)?.campaign_id || "ALL";
    return {
      reply: `I can create a high-priority task targeting your **${Math.max(0, snapshot.funnel.distinctExternalRegistrants - snapshot.funnel.distinctVerifiedExternalVisitors)}** active external registrants who haven't checked in yet. Please confirm below:`,
      proposedAction: {
        type: "CREATE_TASK",
        title:
          "Send 24-hr QR check-in reminder to unverified confirmed external registrants",
        campaign_id: defaultCmp,
        owner: "Meera Iyer",
        deadline: "2025-04-11",
      },
    };
  }

  return {
    reply: `**Local Mode Active (no valid Gemini API key entered — paste your \`AIza...\` or \`AQ....\` key in the top bar for live AI responses):**\nAs of **${snapshot.asOfDate} IST**, you have **${snapshot.funnel.identifiedExternalPeople.toLocaleString()}** identified external people, **${snapshot.funnel.distinctExternalRegistrants.toLocaleString()}** active external registrants, and **${snapshot.funnel.distinctVerifiedExternalVisitors.toLocaleString()}** verified external visitors on **₹${snapshot.unitEconomics.netSpendInr.toLocaleString("en-IN")}** net spend.`,
    proposedAction: null,
  };
}

// Grounded AI copilot (Gemini multi-turn + guardrails)
export async function askGrowthCopilot({
  question,
  snapshot,
  tasks,
  apiKey,
  chatHistory,
}) {
  for (const check of OUT_OF_SCOPE_CHECKS) {
    if (check.match.test(question)) {
      return {
        reply: `**Insufficient Evidence in Dataset:** ${check.reason}`,
        proposedAction: null,
      };
    }
  }

  const cleanKey = (apiKey || "").trim();
  if (isValidGeminiKey(cleanKey)) {
    try {
      const recentHistory = (chatHistory || []).slice(-6).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));

      const result = await callGemini({
        cleanKey,
        systemPrompt: buildSystemPrompt(snapshot, tasks),
        recentHistory,
        question,
      });

      if (result.text) return parseAction(result.text);

      // Show the real reason instead of silently falling back to local mode
      return {
        reply: `**Gemini API Error:** ${result.error}`,
        proposedAction: null,
      };
    } catch (err) {
      return {
        reply: `**Network/API Error:** Could not reach Gemini API (${err.message}).`,
        proposedAction: null,
      };
    }
  }

  return localFallback(question, snapshot);
}
