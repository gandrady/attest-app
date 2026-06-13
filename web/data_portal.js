/* ATTEST — portal / multi-tenant data (self-serve brief) */
(function () {
  // ---- Entity registry (Census-of-Governments style directory) ----
  // claim: unclaimed | pending | claimed
  const REGISTRY = [
    { id: "tn-nashville", name: "Metro Nashville–Davidson County", type: "county", state: "TN", pop: 715884, popYear: 2020, seal: "MN", domains: ["nashville.gov", "nashville.legistar.com"], claim: "claimed", students: null, served: null },
    { id: "co-state", name: "State of Colorado", type: "state", state: "CO", pop: 5773714, popYear: 2020, seal: "CO", domains: ["colorado.gov"], claim: "unclaimed" },
    { id: "ca-state", name: "State of California", type: "state", state: "CA", pop: 39029342, popYear: 2022, seal: "CA", domains: ["ca.gov"], claim: "unclaimed" },
    { id: "il-cook", name: "Cook County", type: "county", state: "IL", pop: 5109292, popYear: 2022, seal: "CC", domains: ["cookcountyil.gov"], claim: "pending" },
    { id: "az-maricopa", name: "Maricopa County", type: "county", state: "AZ", pop: 4420568, popYear: 2022, seal: "MC", domains: ["maricopa.gov"], claim: "unclaimed" },
    { id: "co-denver", name: "City of Denver", type: "municipality", state: "CO", pop: 713252, popYear: 2022, seal: "DE", domains: ["denvergov.org"], claim: "unclaimed" },
    { id: "tx-austin", name: "City of Austin", type: "municipality", state: "TX", pop: 974447, popYear: 2022, seal: "AU", domains: ["austintexas.gov"], claim: "unclaimed" },
    { id: "ma-brookline", name: "Town of Brookline", type: "municipality", state: "MA", pop: 63191, popYear: 2020, seal: "BR", domains: ["brooklinema.gov"], claim: "unclaimed" },
    { id: "tn-murfreesboro", name: "City of Murfreesboro", type: "municipality", state: "TN", pop: 152769, popYear: 2020, seal: "MB", domains: ["murfreesborotn.gov"], claim: "claimed" },
    { id: "vt-hartland", name: "Town of Hartland", type: "township", state: "VT", pop: 3492, popYear: 2020, seal: "HT", domains: ["hartlandvt.org"], claim: "unclaimed" },
    { id: "ks-lindsborg", name: "City of Lindsborg", type: "municipality", state: "KS", pop: 3766, popYear: 2020, seal: "LB", domains: ["lindsborgcity.org"], claim: "unclaimed" },
    { id: "co-dps", name: "Denver Public Schools", type: "school", state: "CO", pop: null, popYear: 2023, seal: "DP", students: 88000, domains: ["dpsk12.org"], claim: "unclaimed" },
    { id: "tn-wcs", name: "Williamson County Schools", type: "school", state: "TN", pop: null, seal: "WC", students: 41000, domains: ["wcs.edu"], claim: "claimed" },
    { id: "ca-lausd", name: "Los Angeles Unified School District", type: "school", state: "CA", pop: null, seal: "LA", students: 538000, domains: ["lausd.org"], claim: "unclaimed" },
    { id: "il-mwrd", name: "Metropolitan Water Reclamation District", type: "special", state: "IL", pop: null, seal: "MW", served: "5.2M served", domains: ["mwrd.org"], claim: "unclaimed" },
    { id: "tx-hcfcd", name: "Harris County Flood Control District", type: "special", state: "TX", pop: null, seal: "HC", served: "4.7M served", domains: ["hcfcd.org"], claim: "unclaimed" },
    { id: "ca-bart", name: "Bay Area Rapid Transit District", type: "special", state: "CA", pop: null, seal: "BA", served: "transit district", domains: ["bart.gov"], claim: "unclaimed" },
    { id: "or-tualatin", name: "Tualatin Valley Water District", type: "special", state: "OR", pop: null, seal: "TV", served: "240k served", domains: ["tvwd.org"], claim: "unclaimed" },
  ];

  const TYPE_META = {
    state: { label: "State", n: "50" },
    county: { label: "County", n: "3,031" },
    municipality: { label: "Municipal & township", n: "35,700" },
    township: { label: "Municipal & township", n: "35,700" },
    school: { label: "School district", n: "12,500" },
    special: { label: "Special district", n: "39,500" },
    consolidated: { label: "Consolidated", n: "—" },
    university: { label: "Public university", n: "—" },
  };

  function deadlineFor(pop) {
    // 50,000+ → Apr 26 2027; smaller + all special districts → Apr 26 2028
    return (pop && pop >= 50000) ? { iso: "2027-04-26", label: "April 26, 2027", tier: "Tier I (50,000+)" }
      : { iso: "2028-04-26", label: "April 26, 2028", tier: "Tier II (under 50,000 / special districts)" };
  }

  // ---- Plans ----
  const PLANS = [
    { key: "free", name: "Free", who: "Anyone, post-claim", price: "$0", priceSub: "forever", users: "1 user",
      features: ["Exposure report", "Read-only inventory", "1 re-scan / quarter", "Request-access log (view)"], cta: "Start free" },
    { key: "essentials", name: "Essentials", who: "Under 50k / special districts", price: "$199", priceSub: "/mo", users: "3 users", popular: false,
      features: ["Everything in Free", "Full triage + bulk rules", "Counsel sign-offs", "Monthly re-scans", "Solo mode"], cta: "Choose Essentials" },
    { key: "standard", name: "Standard", who: "50k–250k population", price: "$900", priceSub: "/mo", users: "Unlimited users", popular: true,
      features: ["Everything in Essentials", "Departments & owners", "Monitoring + upload gate", "SSO (Entra/Google)"], cta: "Choose Standard" },
    { key: "scale", name: "Scale", who: "250k+ / universities / multi-entity", price: "$2,400", priceSub: "/mo", users: "Unlimited + multi-entity",
      features: ["Everything in Standard", "Multi-entity rollup", "SSO/MFA enforcement", "API access", "Priority support"], cta: "Talk to us / quote" },
  ];
  const PLAN_RANK = { free: 0, essentials: 1, standard: 2, scale: 3 };

  // ---- Notifications (behind the bell) ----
  const NOTIFICATIONS = [
    { id: "n1", icon: "scan", tone: "navy", title: "Re-scan complete", body: "37 new documents found, 5 high-risk forms.", ts: "2h ago", unread: true, route: "monitoring" },
    { id: "n2", icon: "gavel", tone: "gold", title: "Sign-off requested", body: "Dana routed the archived-content rule (214 docs) for your signature.", ts: "5h ago", unread: true, route: "signoffs" },
    { id: "n3", icon: "cpu", tone: "engine", title: "Recommendations updated", body: "exception-agent refreshed 3 recommendation cards.", ts: "Yesterday", unread: true, route: "recommendations" },
    { id: "n4", icon: "check_circle", tone: "green", title: "Verification passed", body: "Business Tax Application — 4/4 checks passed.", ts: "2 days ago", unread: false, route: "remediation" },
    { id: "n5", icon: "calendar", tone: "amber", title: "Deadline milestone", body: "289 days remain. 412 documents still undecided.", ts: "3 days ago", unread: false, route: "program" },
  ];

  // ---- Invitations & join requests (Settings / admin) ----
  const INVITATIONS = [
    { id: "i1", email: "mreyes@nashville.gov", role: "Counsel", sent: "May 28", status: "accepted" },
    { id: "i2", email: "lcho@nashville.gov", role: "Department owner", sent: "Jun 2", status: "pending" },
    { id: "i3", email: "council@nashville.gov", role: "Viewer", sent: "Jun 5", status: "pending" },
  ];
  const JOIN_REQUESTS = [
    { id: "j1", name: "Ray Tillman", email: "rtillman@nashville.gov", note: "Codes & Building — domain matched", ts: "1d ago" },
    { id: "j2", name: "Nadia Brooks", email: "nbrooks@nashville.gov", note: "Health Dept — domain matched", ts: "2d ago" },
  ];

  // ---- Async scan job (honest path) ----
  const SCAN_HOSTS = [
    { host: "nashville.gov", state: "done", found: 1240 },
    { host: "planning.nashville.gov", state: "done", found: 312 },
    { host: "nashville.legistar.com", state: "crawling", found: 740, pct: 64 },
    { host: "maps.nashville.gov", state: "queued", found: 0 },
  ];

  // ---- Multi-entity rollup (consultant / COG / league) ----
  const ROLLUP = [
    { id: "tn-nashville", name: "Metro Nashville–Davidson County", seal: "MN", type: "county", docs: 831, triaged: 38, exposure: 187, deadline: "2027-04-26", status: "on_track" },
    { id: "tn-murfreesboro", name: "City of Murfreesboro", seal: "MB", type: "municipality", docs: 412, triaged: 61, exposure: 92, deadline: "2027-04-26", status: "on_track" },
    { id: "tn-wcs", name: "Williamson County Schools", seal: "WC", type: "school", docs: 268, triaged: 22, exposure: 71, deadline: "2027-04-26", status: "behind" },
    { id: "tn-franklin", name: "City of Franklin", seal: "FR", type: "municipality", docs: 503, triaged: 8, exposure: 134, deadline: "2027-04-26", status: "at_risk" },
    { id: "tn-brentwood", name: "City of Brentwood", seal: "BW", type: "municipality", docs: 187, triaged: 74, exposure: 38, deadline: "2027-04-26", status: "ahead" },
  ];

  // ---- Internal admin console (staff-facing) ----
  const ADMIN_CLAIMS = [
    { id: "c1", entity: "Town of Hartland", state: "VT", email: "clerk.hartland@gmail.com", rung: "manual", evidence: "Letterhead PDF + phone on official site", requested: "2h ago", risk: "low" },
    { id: "c2", entity: "City of Lindsborg", state: "KS", email: "info@lindsborg.org", rung: "inbox", evidence: "Inbox-proof link sent to info@", requested: "5h ago", risk: "low" },
    { id: "c3", entity: "Cook County", state: "IL", email: "j.smith@cookcountyil.gov", rung: "domain", evidence: "Domain match (auto-approvable)", requested: "1d ago", risk: "none" },
  ];
  const ADMIN_TENANTS = [
    { entity: "Metro Nashville–Davidson County", plan: "Standard", users: 6, docs: 831, mode: "Team", status: "active" },
    { entity: "City of Murfreesboro", plan: "Essentials", users: 2, docs: 412, mode: "Team", status: "active" },
    { entity: "Williamson County Schools", plan: "Essentials", users: 1, docs: 268, mode: "Solo", status: "active" },
    { entity: "Town of Hartland", plan: "Free", users: 1, docs: 0, mode: "Solo", status: "claim_pending" },
  ];
  const ADMIN_SCANJOBS = [
    { entity: "Town of Hartland", host: "hartlandvt.org", state: "crawling", pct: 42, started: "12m ago" },
    { entity: "City of Lindsborg", host: "lindsborgcity.org", state: "queued", pct: 0, started: "—" },
    { entity: "Maricopa County", host: "maricopa.gov", state: "done", pct: 100, started: "1h ago" },
  ];

  Object.assign(window.DATA, {
    REGISTRY, TYPE_META, deadlineFor, PLANS, PLAN_RANK, NOTIFICATIONS,
    INVITATIONS, JOIN_REQUESTS, SCAN_HOSTS, ROLLUP, ADMIN_CLAIMS, ADMIN_TENANTS, ADMIN_SCANJOBS,
  });
})();
