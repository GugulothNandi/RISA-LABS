# RISA Growth Command Center — CampusFest 2025 (Challenge A: Attendee Growth)

React + Vite + Tailwind + SheetJS dashboard, budget simulator, task board and a Gemini copilot grounded in `Attendee_Dataset.xlsx`.

## 1. Setup
1. Install Node.js LTS, then `npm install`
2. Copy `Attendee_Dataset.xlsx` to `public/Attendee Dataset.xlsx` (or use **Upload .xlsx** in the app)
3. Optional: `.env` with `VITE_GEMINI_API_KEY=...` (or paste a key in the top bar)
4. `npm run dev` → http://localhost:5173 · `npm run build` → `dist/`

**Deploy (Vercel):** push to GitHub, import the repo, framework "Vite", deploy. Put the xlsx in `public/` before pushing.
**Key safety:** any `VITE_` variable is visible in the published JavaScript. For a public demo, leave it unset and let reviewers paste their own key (stored only in their browser), or add a small serverless proxy.

## 2. Data & rules (from the workbook's Read me / Field guide)
- Targets apply to distinct **external** people only (`person_type = external`); 60 internal/staff/test profiles are excluded.
- Rows repeating a source ID are import retries and count once: **26 removed** (2 daily marketing, 4 registration history, 20 check-ins).
- Latest registration status per registration comes from Registration History; 183 external people end as cancelled.
- **Verified visitor** = external, check-in `result = admitted` and `verification = verified`, counted once per person.
- Point-in-time: every view uses records up to 23:59 IST on the chosen date; the target plan active then is used (launch plan until 15 Mar 09:00, revised plan after).
- `reported_reach` is not deduplicated across days; tax/GST is not modeled; campaign attribution is observational.

## 3. Verified baseline (as of 20 Apr 2025)
| Metric | Value |
|---|---|
| Identified external people | 3,625 |
| Active external registrants | 2,617 |
| Verified external visitors | 2,050 (78.3% of registrants) |
| Net spend | ₹2,74,000 (₹26,000 of ₹3,00,000 unspent) |
| Cost per verified visitor | ₹134 |
| Revised goal | 2,200 visitors · 3,200 registrations · 3,600 leads |

| Campaign | Spend | Leads | Regs | Visitors | ₹/visitor | Show-up | Signal |
|---|---|---|---|---|---|---|---|
| C01 Ambassadors | 42,000 | 600 | 497 | 390 | 108 | 78% | Scale |
| C02 Paid Social | 93,000 | 960 | 620 | 340 | 274 | 55% | Kill / Fix |
| C03 Creators | 59,000 | 490 | 314 | 175 | 337 | 56% | Kill / Fix |
| C04 College Partners | 31,000 | 500 | 432 | 385 | 81 | 89% | Scale |
| C05 Referrals | 19,000 | 410 | 332 | 275 | 69 | 83% | Scale |
| C06 Organic | 14,000 | 290 | 233 | 195 | 72 | 84% | Scale |
| C07 Community | 16,000 | 250 | 189 | 165 | 97 | 87% | Scale |

125 verified visitors and 125 leads have no campaign attribution (shown as unattributed, not assigned).

## 4. Target model (base 2,650 · stretch 3,250)
Additions = amount × efficiency ÷ target campaign cost per visitor; losses = amount ÷ source campaign cost per visitor.
- **Base:** cut ₹70K (C02 ₹40K, C03 ₹30K) = −235. Redeploy to C05 ₹20K, C04 ₹25K, C06 ₹10K, C01 ₹15K at 60% efficiency = +525. Headroom ₹26K to C04/C05 at 60% = +208. Subtotal ≈ 2,548. Show-up 78.3%→82% → ≈ 2,669, quoted as **2,650** (CAC ₹113).
- **Stretch:** cut ₹100K (C02 ₹60K, C03 ₹40K) = −338; add ₹100K at 70% efficiency + ₹26K headroom; +5% registrations from a referral loop; show-up 86% → ≈ 3,272, quoted as **3,250** (CAC ₹92).
- **Assumptions (not in data):** 60%/70% efficiency (diminishing returns), show-up lifts, +5% referral boost, vendor-funded ₹99 food credit, venue comfort ≥ 3,000/day, city choice and segment sizes. Test each with a ₹10K tranche before scaling.

## 5. Prioritization framework
ICE (Impact, Confidence, Ease; 1–10; score = average). Confidence is highest where the workbook shows results.
College groups 7.7 · Referral loop 7.7 · Organic 6.7 · Ambassadors 6.3 · Food-credit lock-in 6.0. Cut: C02/C03 spend; reject flat-fee creators and vanity awareness.

## 6. App features
- Funnel KPIs vs the active target plan; as-of-date time travel (IST).
- Campaign table: spend (editable), leads→registrations, show-up, cost per visitor, signal, status.
- Signals: **Scale** = cost/visitor ≤ ₹120 and show-up ≥ 75%; **Kill / Fix** = spend ≥ ₹30K and (cost > ₹250 or show-up < 60%); **Paused** overrides.
- **Budget Reallocation Simulator:** projected visitors, CAC, budget check, and "Turn this into a task".
- Task board (add / status / delete); edits persist in browser localStorage and feed the copilot context.
- Copilot: answers from the live snapshot (funnel, campaigns, targets, hygiene, tasks, field guide), proposes tasks/pauses with confirm button, refuses unsupported questions.

## 7. Tools & provenance
React, Vite, Tailwind 3, lucide-react, SheetJS (xlsx), Google Gemini API (`gemini-3.5-flash`, falling back to `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`). Strategy deck and this README were prepared with Claude.
Fixes made during review: check-in dedupe used a non-existent `checkin_id` column (now `event_id`); "verified" previously counted pending/unverified admissions (2,080 → 2,050); signal thresholds could not flag C02/C03; out-of-scope matching now uses whole words.

## 8. Known limitations
- Persistence is per-browser (localStorage), not a shared database — add Supabase for multi-user.
- Spend edits and simulations are what-ifs; they do not change source data or actual visitors.
- First-touch attribution only; unattributed rows stay unattributed.
- Copilot sees a summary snapshot (no day-by-day series), and refusal rules are keyword-based plus the model's own instructions.
- Strategy numbers beyond the workbook are assumptions listed in section 4.
