// Fallback sample data (auto-overwritten by /public/Attendee Dataset.xlsx)
export const FALLBACK_WORKBOOK = {
  Event: [
    {
      event_name: "CampusFest 2025",
      history_start: "2025-01-15",
      history_end: "2025-04-20",
      event_starts_at: "2025-04-12T09:00:00+05:30",
      event_ends_at: "2025-04-13T21:00:00+05:30",
      timezone: "Asia/Kolkata",
      currency: "INR",
      fictional: true,
    },
  ],
  "Read me": [
    {
      topic: "ATTENDEE ACQUISITION DATA",
      description:
        "CampusFest 2025 is a two-day event on 12-13 April 2025. Records cover 15 Jan - 20 Apr 2025.",
    },
    {
      topic: "Deduplication",
      description:
        "Exact repeated activity_id, interaction_id, history_id, and checkin_id rows are import retries and count once.",
    },
    {
      topic: "External Visitors",
      description:
        "Targets apply strictly to distinct verified external visitors (person_type = external).",
    },
    {
      topic: "Anonymous Metrics",
      description:
        "reported_reach is daily platform reach; cross-day overlap is unmeasured so summing does not yield unique people.",
    },
    {
      topic: "Spend Rules",
      description:
        "marketing_spend_inr is whole INR net posted debits minus credits; tax/GST is not modeled.",
    },
  ],
  "Field guide": [
    {
      source_table: "campaign_daily.csv",
      field: "reported_reach",
      meaning:
        "Platform-reported daily reach. Cross-day identity overlap is not supplied.",
    },
    {
      source_table: "campaign_daily.csv",
      field: "marketing_spend_inr",
      meaning:
        "Net posted ledger amount in whole INR (debit minus credit). Tax is not modeled.",
    },
    {
      source_table: "people.csv",
      field: "person_type",
      meaning:
        "external, internal, staff or test. Targets apply to distinct external visitors.",
    },
    {
      source_table: "registrations.csv",
      field: "campaign_id",
      meaning:
        "Recorded acquisition source; observational relationship, does not prove causal uplift.",
    },
  ],
  Targets: [],
  Campaigns: [],
  "Daily Marketing": [],
  People: [],
  "Interest and Engagement": [],
  Registrations: [],
  "Registration History": [],
  "Check-ins": [],
};
