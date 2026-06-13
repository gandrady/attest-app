/* ATTEST — seed data (Metro Nashville–Davidson County demo tenant) */
(function () {
  const ENTITY = {
    name: "Metro Nashville–Davidson County",
    short: "Metro Nashville",
    seal: "MN",
    type: "Consolidated city-county",
    state: "Tennessee",
    population: "715,884",
    tier: "50,000+",
    deadline: "April 26, 2027",
    deadlineISO: "2027-04-26",
  };

  const ENTITIES = [
    { name: "Metro Nashville–Davidson County", seal: "MN", role: "ADA / Title II Coordinator" },
    { name: "City of Murfreesboro", seal: "MB", role: "Consultant" },
    { name: "Williamson County Schools", seal: "WC", role: "Consultant" },
  ];

  const USERS = {
    coordinator: { id: "u1", name: "Dana Whitfield", initials: "DW", role: "ADA / Title II Coordinator", roleKey: "coordinator", email: "dwhitfield@nashville.gov", color: "#2B5279" },
    counsel: { id: "u2", name: "Marcus Reyes", initials: "MR", role: "Counsel / City Attorney", roleKey: "counsel", email: "mreyes@nashville.gov", color: "#7E6320" },
    web: { id: "u3", name: "Priya Nadeau", initials: "PN", role: "Web / Digital Comms Manager", roleKey: "web", email: "pnadeau@nashville.gov", color: "#085D3A" },
    owner: { id: "u4", name: "Sam Okafor", initials: "SO", role: "Finance Web Admin", roleKey: "owner", email: "sokafor@nashville.gov", color: "#912018" },
    viewer: { id: "u5", name: "Council Office", initials: "CO", role: "Executive / Council (read-only)", roleKey: "viewer", email: "council@nashville.gov", color: "#515B68" },
  };

  const ENGINE = { name: "classification-agent", version: "v2.3" };

  // ---- KPIs ----
  const KPI = {
    documents: 831,
    pages: 14920,
    pagesEstimated: true,
    triagedPct: 38,
    highRisk: 142,
    exposureLow: 142000,
    exposureHigh: 231000,
    exposureMid: 187000,
    aiLow: 26000,
    aiHigh: 61000,
    burnedExposure: 84000,
    departmentsTotal: 23,
    departmentsAssigned: 14,
    rescanLast: "May 30, 2026",
    newSinceLast: 37,
  };

  // ---- Journey phases ----
  const PHASES = [
    { n: 1, key: "inventory", name: "See everything", sub: "Inventory", state: "done", pct: 100 },
    { n: 2, key: "ownership", name: "Assign ownership", sub: "Owners", state: "cur", pct: 61 },
    { n: 3, key: "decide", name: "Decide", sub: "Triage, bulk-first", state: "cur", pct: 38 },
    { n: 4, key: "fix", name: "Fix", sub: "Remediate & verify", state: "todo", pct: 9 },
    { n: 5, key: "govern", name: "Stay compliant", sub: "Monitor & govern", state: "todo", pct: 0 },
  ];

  // ---- Departments ----
  const DEPTS = [
    { name: "Metro Clerk", docs: 311, owner: "Sam Okafor", email: "sokafor@nashville.gov", progress: 44, source: "Legistar" },
    { name: "Finance", docs: 96, owner: "Sam Okafor", email: "sokafor@nashville.gov", progress: 52, source: "web" },
    { name: "Planning", docs: 88, owner: "Lena Cho", email: "lcho@nashville.gov", progress: 31, source: "web" },
    { name: "Public Works", docs: 74, owner: null, email: null, progress: 0, source: "web" },
    { name: "Codes & Building", docs: 61, owner: "Ray Tillman", email: "rtillman@nashville.gov", progress: 27, source: "web" },
    { name: "Parks & Recreation", docs: 52, owner: null, email: null, progress: 0, source: "web" },
    { name: "Health", docs: 44, owner: "Nadia Brooks", email: "nbrooks@nashville.gov", progress: 18, source: "web" },
    { name: "Elections", docs: 31, owner: "Carl Mendez", email: "cmendez@nashville.gov", progress: 74, source: "web" },
    { name: "Water Services", docs: 23, owner: null, email: null, progress: 0, source: "web" },
    { name: "Human Resources", docs: 19, owner: "Tara Singh", email: "tsingh@nashville.gov", progress: 12, source: "web" },
  ];

  // ---- Recommendation cards (Phase 3 engine output) ----
  const RECS = [
    {
      id: "r1", priority: 1, conf: "high", agent: "exception-agent v2",
      icon: "archive",
      title: "214 pre-2024 meeting minutes look like archived-content exception candidates",
      count: 214, basis: "§ 35.201(a) Archived content",
      finding: "Documents are dated before the 4/26/2024 cutoff, originate from the Metro Clerk Legistar body, and have not been modified since posting.",
      recommend: "Apply one counsel-signed bulk rule to mark these as archived-content exceptions.",
      needs: "One signature from Counsel or the ADA Coordinator.",
      contingency: "Documents must be moved to a clearly labeled archive area and kept unchanged.",
      impactDollar: -31000, impactPct: +9,
      criteria: { type: "minutes_agenda", dept: "Metro Clerk", before: "2024-04-26", risk: "any" },
    },
    {
      id: "r2", priority: 2, conf: "high", agent: "classification-agent v2.3",
      icon: "form",
      title: "88 active forms can never qualify for an exception",
      count: 88, basis: "Killer caveat · § 35.201(b)",
      finding: "These documents are used to apply for, access, or participate in services, so the preexisting-document exception is permanently unavailable.",
      recommend: "Route 61 simple forms to HTML conversion; send 27 complex/fillable forms to a remediation vendor (packet auto-generated).",
      needs: "Confirm the split and generate the vendor packet.",
      contingency: null,
      impactDollar: -14600, impactPct: +11,
      criteria: { type: "active_form", dept: "All", before: null, risk: "high" },
    },
    {
      id: "r3", priority: 3, conf: "low", agent: "date-extraction-agent v1",
      icon: "calendar",
      title: "42 documents have unknown posting dates",
      count: 42, basis: "Blocks exception evaluation",
      finding: "No reliable posted_date could be extracted, so archived-content and preexisting-document exceptions cannot be assessed yet.",
      recommend: "Assign these to department owners to confirm the posting date.",
      needs: "Department owners confirm dates (12 already routed to Finance).",
      contingency: null,
      impactDollar: 0, impactPct: +5,
      criteria: { type: "any", dept: "Mixed", before: null, risk: "any" },
    },
    {
      id: "r4", priority: 4, conf: "med", agent: "classification-agent v2.3",
      icon: "html",
      title: "53 text-only ordinances are good HTML-conversion candidates",
      count: 53, basis: "Lower cost than remediation",
      finding: "These are text-heavy ordinances with no forms or complex tables — the conversion agent can produce clean semantic HTML for human review.",
      recommend: "Queue for the conversion agent; converted HTML goes to conversion review before publishing.",
      needs: "Approve the batch to start conversion.",
      contingency: null,
      impactDollar: -9200, impactPct: +6,
      criteria: { type: "ordinance_legal", dept: "Metro Clerk", before: null, risk: "low" },
    },
  ];

  // ---- Sign-off queue (Counsel) ----
  const SIGNOFFS = [
    {
      id: "s1", kind: "rule", waiting: 6,
      title: "Archived-content exception — pre-2024 Clerk minutes",
      basis: "§ 35.201(a) Archived content",
      count: 214, exposure: -31000,
      rationale: "All four archived-content conditions appear satisfied: created before 4/26/2024, retained for recordkeeping, will be stored in a labeled archive area, and unchanged since archiving. The engine flagged these as candidates; your signature records the determination.",
      contingency: "Documents moved to a labeled archive area by Q3 2026.",
      proposedBy: "exception-agent v2", conf: "high",
      samples: 6,
    },
    {
      id: "s2", kind: "rule", waiting: 2,
      title: "Third-party content — Chamber of Commerce reports",
      basis: "§ 35.201(c) Third-party content",
      count: 19, exposure: -2400,
      rationale: "Posted by an unaffiliated third party and not under contract with Metro. Candidate for the third-party exception pending confirmation that no posting contract exists.",
      contingency: "Confirm no contract governs these postings.",
      proposedBy: "exception-agent v2", conf: "med",
      samples: 4,
    },
    {
      id: "s3", kind: "determination", waiting: 1,
      title: "Override: budget PDF reclassified active_form → report_plan",
      basis: "Classification correction",
      count: 1, exposure: 0,
      rationale: "Web manager corrected the agent's classification. Because reclassification changes exception eligibility, your acknowledgment is recorded on the determination.",
      contingency: null,
      proposedBy: "Priya Nadeau (human override)", conf: null,
      samples: 1,
    },
  ];

  // ---- Documents (representative sample of the 831) ----
  const DOCS = [
    { id: "D-0412", name: "BL2024-318 Stormwater Ordinance", ext: "pdf", dept: "Metro Clerk", system: "legistar", type: "ordinance_legal", typeLabel: "Ordinance / legal", posted: "2024-02-11", postedEst: false, pages: 14, pagesEst: false, risk: 71, riskTier: "high", disposition: "pending", exception: "candidate", conf: "high", owner: "Sam Okafor", cost: 184 },
    { id: "D-0118", name: "2022 Operating Budget Book", ext: "pdf", dept: "Finance", system: "web", type: "budget_financial", typeLabel: "Budget / financial", posted: "2022-06-30", postedEst: false, pages: 312, pagesEst: true, risk: 88, riskTier: "high", disposition: "pending", exception: "candidate", conf: "med", owner: "Sam Okafor", cost: 4118 },
    { id: "D-0773", name: "Business Tax Application (fillable)", ext: "pdf", dept: "Finance", system: "web", type: "active_form", typeLabel: "Active form", posted: "2023-01-15", postedEst: false, pages: 4, pagesEst: false, risk: 94, riskTier: "high", disposition: "remediate", exception: "fails", conf: "high", owner: "Sam Okafor", cost: 242 },
    { id: "D-0501", name: "Planning Commission Minutes 03-2021", ext: "pdf", dept: "Metro Clerk", system: "legistar", type: "minutes_agenda", typeLabel: "Minutes / agenda", posted: "2021-03-09", postedEst: false, pages: 8, pagesEst: false, risk: 22, riskTier: "low", disposition: "exception_confirmed", exception: "candidate", conf: "high", owner: "Sam Okafor", cost: 44 },
    { id: "D-0259", name: "ADA Transition Plan Update", ext: "docx", dept: "Public Works", system: "web", type: "report_plan", typeLabel: "Report / plan", posted: "2025-09-02", postedEst: false, pages: 36, pagesEst: false, risk: 64, riskTier: "med", disposition: "pending", exception: null, conf: "high", owner: null, cost: 198 },
    { id: "D-0640", name: "Rezoning Notice — Antioch", ext: "pdf", dept: "Planning", system: "web", type: "notice", typeLabel: "Notice", posted: "2024-11-20", postedEst: false, pages: 2, pagesEst: false, risk: 41, riskTier: "med", disposition: "pending", exception: null, conf: "med", owner: "Lena Cho", cost: 11 },
    { id: "D-0087", name: "Davidson County Precinct Map", ext: "pdf", dept: "Elections", system: "web", type: "map", typeLabel: "Map", posted: "2020-08-01", postedEst: true, pages: 1, pagesEst: false, risk: 79, riskTier: "high", disposition: "pending", exception: null, conf: "low", owner: "Carl Mendez", cost: 61 },
    { id: "D-0922", name: "Employee Health Plan Enrollment", ext: "pdf", dept: "Human Resources", system: "web", type: "active_form", typeLabel: "Active form", posted: "2023-10-01", postedEst: false, pages: 6, pagesEst: false, risk: 90, riskTier: "high", disposition: "convert_html", exception: "fails", conf: "high", owner: "Tara Singh", cost: 363 },
    { id: "D-0333", name: "Council Agenda 2019-04-16", ext: "pdf", dept: "Metro Clerk", system: "legistar", type: "minutes_agenda", typeLabel: "Minutes / agenda", posted: "2019-04-16", postedEst: false, pages: 5, pagesEst: false, risk: 17, riskTier: "low", disposition: "exception_confirmed", exception: "candidate", conf: "high", owner: "Sam Okafor", cost: 28 },
    { id: "D-0710", name: "Sidewalk Capital Spreadsheet", ext: "xlsx", dept: "Public Works", system: "web", type: "spreadsheet_data", typeLabel: "Spreadsheet / data", posted: "2024-07-22", postedEst: false, pages: 1, pagesEst: true, risk: 58, riskTier: "med", disposition: "pending", exception: null, conf: "med", owner: null, cost: 88 },
    { id: "D-0155", name: "RFP — Fleet Management Services", ext: "pdf", dept: "Finance", system: "web", type: "procurement", typeLabel: "Procurement", posted: "2025-02-18", postedEst: false, pages: 47, pagesEst: false, risk: 69, riskTier: "med", disposition: "pending", exception: null, conf: "high", owner: "Sam Okafor", cost: 622 },
    { id: "D-0808", name: "Sample Ballot — August 2024", ext: "pdf", dept: "Elections", system: "web", type: "ballot", typeLabel: "Ballot", posted: "2024-07-05", postedEst: false, pages: 3, pagesEst: false, risk: 83, riskTier: "high", disposition: "remediate", exception: "fails", conf: "high", owner: "Carl Mendez", cost: 182 },
    { id: "D-0044", name: "Parks Master Plan 2018", ext: "pdf", dept: "Parks & Recreation", system: "web", type: "report_plan", typeLabel: "Report / plan", posted: "2018-05-10", postedEst: true, pages: 120, pagesEst: true, risk: 55, riskTier: "med", disposition: "pending", exception: "candidate", conf: "low", owner: null, cost: 1584 },
    { id: "D-0612", name: "Food Permit Application", ext: "pdf", dept: "Health", system: "web", type: "active_form", typeLabel: "Active form", posted: "2023-05-30", postedEst: false, pages: 5, pagesEst: false, risk: 92, riskTier: "high", disposition: "pending", exception: "fails", conf: "high", owner: "Nadia Brooks", cost: 302 },
    { id: "D-0299", name: "Codes Inspection Checklist", ext: "docx", dept: "Codes & Building", system: "web", type: "general", typeLabel: "General", posted: "2024-09-14", postedEst: false, pages: 3, pagesEst: false, risk: 36, riskTier: "low", disposition: "pending", exception: null, conf: "med", owner: "Ray Tillman", cost: 17 },
    { id: "D-0467", name: "Board of Equalization Minutes 2020", ext: "pdf", dept: "Metro Clerk", system: "legistar", type: "minutes_agenda", typeLabel: "Minutes / agenda", posted: "2020-11-12", postedEst: false, pages: 6, pagesEst: false, risk: 19, riskTier: "low", disposition: "pending", exception: "candidate", conf: "high", owner: "Sam Okafor", cost: 33 },
    { id: "D-0531", name: "Water Quality Report 2025", ext: "pdf", dept: "Water Services", system: "web", type: "report_plan", typeLabel: "Report / plan", posted: "2025-06-01", postedEst: false, pages: 22, pagesEst: false, risk: 60, riskTier: "med", disposition: "pending", exception: null, conf: "high", owner: null, cost: 290 },
    { id: "D-0190", name: "Open Records Request Form", ext: "pdf", dept: "Metro Clerk", system: "web", type: "active_form", typeLabel: "Active form", posted: "2022-02-01", postedEst: false, pages: 2, pagesEst: false, risk: 87, riskTier: "high", disposition: "pending", exception: "fails", conf: "high", owner: "Sam Okafor", cost: 121 },
    { id: "D-0355", name: "Historic Zoning Overlay Map", ext: "pdf", dept: "Planning", system: "web", type: "map", typeLabel: "Map", posted: "2021-09-09", postedEst: true, pages: 1, pagesEst: false, risk: 76, riskTier: "high", disposition: "pending", exception: null, conf: "low", owner: "Lena Cho", cost: 61 },
    { id: "D-0688", name: "Annual Financial Report (CAFR) 2023", ext: "pdf", dept: "Finance", system: "web", type: "budget_financial", typeLabel: "Budget / financial", posted: "2023-12-15", postedEst: false, pages: 240, pagesEst: true, risk: 81, riskTier: "high", disposition: "pending", exception: "candidate", conf: "med", owner: "Sam Okafor", cost: 3168 },
  ];

  // ---- Audit trail ----
  const AUDIT = [
    { ts: "2026-05-31 09:14", actor: "exception-agent v2", actorType: "agent", action: "Proposed exception", detail: "214 docs → archived_content candidate (confidence high)", doc: "rule:r1" },
    { ts: "2026-05-31 11:02", actor: "Dana Whitfield", actorType: "human", role: "ADA Coordinator", action: "Created bulk rule", detail: "Archived-content exception — pre-2024 Clerk minutes (pending Counsel)", doc: "rule:s1" },
    { ts: "2026-05-30 16:48", actor: "classification-agent v2.3", actorType: "agent", action: "Re-scan classified", detail: "37 new documents classified; 3 recommendation cards updated", doc: null },
    { ts: "2026-05-29 14:20", actor: "Marcus Reyes", actorType: "human", role: "Counsel", action: "Signed rule", detail: "Active-forms → remediation routing (88 docs)", doc: "rule:r2" },
    { ts: "2026-05-29 14:19", actor: "Priya Nadeau", actorType: "human", role: "Web Manager", action: "Overrode classification", detail: "D-0688 active_form → budget_financial", doc: "D-0688" },
    { ts: "2026-05-28 10:05", actor: "Dana Whitfield", actorType: "human", role: "ADA Coordinator", action: "Assigned owner", detail: "Finance → Sam Okafor (96 documents)", doc: null },
    { ts: "2026-05-27 08:31", actor: "verification-agent v1", actorType: "agent", action: "Verification report", detail: "D-0773 returned from vendor — 4/4 checks passed", doc: "D-0773" },
  ];

  // ---- Activity feed (program) ----
  const ACTIVITY = [
    { ts: "2h ago", icon: "scan", text: "Re-scan completed — 37 new documents found, 5 high-risk forms", who: "system" },
    { ts: "5h ago", icon: "sign", text: "Marcus Reyes signed the active-forms routing rule (88 docs)", who: "human" },
    { ts: "Yesterday", icon: "engine", text: "exception-agent updated 3 recommendation cards", who: "agent" },
    { ts: "Yesterday", icon: "owner", text: "Finance assigned to Sam Okafor", who: "human" },
    { ts: "2 days ago", icon: "verify", text: "Business Tax Application verified — 4/4 checks passed", who: "agent" },
  ];

  // ---- Tasks (dept owner) ----
  const TASKS = [
    { id: "t1", kind: "confirm_date", label: "Confirm posting dates", count: 12, due: "Jun 18", priority: "high" },
    { id: "t2", kind: "verify_removal", label: "Verify document removals", count: 3, due: "Jun 20", priority: "med" },
    { id: "t3", kind: "review_class", label: "Review low-confidence classifications", count: 8, due: "Jun 24", priority: "low" },
  ];

  // ---- Burn-down series (open exposure $ over time, in thousands) ----
  const BURNDOWN = [
    { m: "Jan", v: 271 }, { m: "Feb", v: 271 }, { m: "Mar", v: 258 },
    { m: "Apr", v: 231 }, { m: "May", v: 198 }, { m: "Jun", v: 187 },
    { m: "Jul", v: 156, proj: true }, { m: "Aug", v: 118, proj: true },
    { m: "Sep", v: 84, proj: true }, { m: "Oct", v: 52, proj: true },
  ];

  // ---- Rates ----
  const RATES = {
    vendor: [
      { tier: "Simple", rate: 5.50 },
      { tier: "Complex", rate: 13.20 },
      { tier: "Forms / OCR", rate: 60.50 },
    ],
    ai: [
      { tier: "Simple", rate: 1.00 },
      { tier: "Complex", rate: 3.00 },
      { tier: "Forms / OCR", rate: 5.00 },
    ],
  };

  // ---- Low-confidence classification review queue ----
  const REVIEW_QUEUE = [
    { id: "D-0087", name: "Davidson County Precinct Map", ext: "pdf", proposed: "map", conf: "low", alt: ["notice", "general"] },
    { id: "D-0355", name: "Historic Zoning Overlay Map", ext: "pdf", proposed: "map", conf: "low", alt: ["report_plan"] },
    { id: "D-0044", name: "Parks Master Plan 2018", ext: "pdf", proposed: "report_plan", conf: "low", alt: ["general"] },
    { id: "D-0710", name: "Sidewalk Capital Spreadsheet", ext: "xlsx", proposed: "spreadsheet_data", conf: "med", alt: ["budget_financial"] },
  ];

  window.DATA = { ENTITY, ENTITIES, USERS, ENGINE, KPI, PHASES, DEPTS, RECS, SIGNOFFS, DOCS, AUDIT, ACTIVITY, TASKS, BURNDOWN, RATES, REVIEW_QUEUE };
})();
