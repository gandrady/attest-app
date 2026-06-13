/* ATTEST — marketing landing + trust pages (public, pre-auth) */
const { useState: useM } = React;

function MkNav({ go }) {
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 30, background: "rgba(255,255,255,.86)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--border-subtle)" }}>
      <div className="mk-section row between" style={{ height: 64 }}>
        <button className="row gap-10" onClick={() => go("landing")} style={{ border: "none", background: "none" }}>
          <Logo size={30} /><span style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-.02em" }}>Attest</span>
        </button>
        <nav className="row gap-6" aria-label="Marketing">
          <button className="btn btn-ghost btn-sm" onClick={() => go("security")}>Security</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go("accessibility")}>Accessibility</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go("plans")}>Pricing</button>
          {window.__attestBooted
            ? <Button variant="primary" size="sm" iconRight="arrow_right" onClick={() => go("app")}>Back to workspace</Button>
            : <React.Fragment><button className="btn btn-ghost btn-sm" onClick={() => go("signin")}>Sign in</button><Button variant="primary" size="sm" icon="search" onClick={() => go("entitypick")}>Find your entity</Button></React.Fragment>}
        </nav>
      </div>
    </header>
  );
}

function MkFooter({ go }) {
  return (
    <footer style={{ background: "var(--navy-900)", color: "var(--navy-200)", marginTop: 0 }}>
      <div className="mk-section" style={{ padding: "44px 28px 28px" }}>
        <div className="row between wrap gap-24" style={{ alignItems: "flex-start" }}>
          <div style={{ maxWidth: 300 }}>
            <div className="row gap-10" style={{ marginBottom: 12 }}><Logo size={28} /><span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Attest</span></div>
            <p className="t-sm" style={{ color: "var(--navy-300)" }}>ADA Title II document compliance for every US public entity. Not a law firm; Attest records the determinations your staff and counsel make.</p>
          </div>
          <div className="row gap-32 wrap">
            {[["Product", [["Find your entity", "entitypick"], ["Pricing", "plans"], ["Sign in", "signin"]]],
              ["Trust", [["Security", "security"], ["Accessibility & VPAT", "accessibility"], ["Legal & privacy", "legal"]]],
              ["Crawler", [["What our crawler does", "crawler"], ["Status", "security"]]]].map(([h, links]) => (
              <div key={h} className="stack gap-8">
                <span className="t-label" style={{ color: "var(--navy-400)" }}>{h}</span>
                {links.map(([l, r]) => <button key={l} className="t-sm" onClick={() => go(r)} style={{ border: "none", background: "none", color: "var(--navy-200)", textAlign: "left", cursor: "pointer", padding: 0 }}>{l}</button>)}
              </div>
            ))}
          </div>
        </div>
        <div className="row between wrap gap-12" style={{ marginTop: 32, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,.1)", fontSize: 12.5, color: "var(--navy-400)" }}>
          <span>© 2026 Attest, Inc. · Not legal advice.</span>
          <span>SOC 2 Type II · WCAG 2.1 AA · SPF/DKIM/DMARC</span>
        </div>
      </div>
    </footer>
  );
}

function Landing({ go }) {
  const reg = window.DATA.REGISTRY;
  return (
    <div style={{ background: "var(--paper)" }}>
      <MkNav go={go} />

      {/* Hero */}
      <section className="mk-grid-bg" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="mk-section" style={{ padding: "64px 28px 56px" }}>
          <div className="badge badge-gold" style={{ marginBottom: 18 }}><Icon name="scale" size={13} /> ADA Title II · 28 CFR Part 35 · DOJ final rule</div>
          <h1 style={{ fontSize: 52, lineHeight: 1.04, fontWeight: 800, letterSpacing: "-.025em", maxWidth: 820, marginBottom: 20 }}>
            The web-accessibility deadline is real.<br /><span style={{ color: "var(--navy-700)" }}>Most of your documents </span><span style={{ color: "var(--gold-600)" }}>don’t need expensive remediation.</span>
          </h1>
          <p className="t-body" style={{ fontSize: 19, lineHeight: 1.55, color: "var(--text-secondary)", maxWidth: 640, marginBottom: 14 }}>
            Attest inventories every document on your government’s websites, scores the risk, and shows you which ones qualify for a legal exception — so you remediate the few that matter, not the thousands that don’t.
          </p>
          <div className="row gap-20 wrap" style={{ margin: "22px 0 28px" }}>
            {[["Apr 26, 2027", "Population 50,000+"], ["Apr 26, 2028", "Under 50,000 + all special districts"]].map(([d, w]) => (
              <div key={d} className="row gap-10"><div className="av" style={{ width: 38, height: 38, borderRadius: 9, background: "var(--gold-50)", color: "var(--gold-700)" }}><Icon name="calendar" size={19} /></div><div className="stack" style={{ gap: 0 }}><span style={{ fontWeight: 800, fontSize: 16 }}>{d}</span><span className="faint t-xs">{w}</span></div></div>
            ))}
          </div>
          <div className="row gap-12 wrap">
            <Button variant="primary" size="lg" icon="search" onClick={() => go("entitypick")}>Find your entity</Button>
            <Button variant="secondary" size="lg" icon="bolt" onClick={() => go("entitypick")}>Run a free exposure scan</Button>
          </div>
          <p className="faint t-sm" style={{ marginTop: 14 }}>No card. No sales call. Pick your entity and we’ll email your report — usually under an hour.</p>
        </div>
      </section>

      {/* Wedge / how it works */}
      <section className="mk-section" style={{ padding: "56px 28px" }}>
        <div className="t-label center" style={{ marginBottom: 8 }}>How Attest works</div>
        <h2 className="t-h1 center" style={{ marginBottom: 36 }}>Scan → triage → defensible, in five moves</h2>
        <div className="grid grid-4">
          {[
            { i: "scan", t: "Inventory everything", d: "We crawl your sites and board portals and find every PDF, Word, Excel and scanned form." },
            { i: "sparkle", t: "Triage, bulk-first", d: "The engine groups documents and proposes dispositions — most resolve in a few signed rules." },
            { i: "gavel", t: "Decide, accountably", d: "Exception calls carry a named signature. Attest records; it never gives legal advice." },
            { i: "shield", t: "Stay compliant", d: "Monthly re-scans, a pre-publication gate, and an evidence trail that builds itself." },
          ].map(c => (
            <div key={c.t} className="tile">
              <div className="av" style={{ width: 42, height: 42, borderRadius: 10, background: "var(--navy-50)", color: "var(--navy-700)", marginBottom: 12 }}><Icon name={c.i} size={21} /></div>
              <h3 className="t-title" style={{ marginBottom: 5 }}>{c.t}</h3>
              <p className="muted t-sm">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Market band */}
      <section style={{ background: "var(--navy-900)", color: "#fff" }}>
        <div className="mk-section" style={{ padding: "48px 28px" }}>
          <div className="row between wrap gap-24" style={{ alignItems: "center" }}>
            <div style={{ maxWidth: 420 }}>
              <h2 className="t-h2" style={{ color: "#fff", marginBottom: 8 }}>Built for all 90,800+ covered entities</h2>
              <p className="t-sm" style={{ color: "var(--navy-200)" }}>From a state government to a 3,500-person township to a rural water district — same five-phase journey, priced to your size.</p>
            </div>
            <div className="row gap-28 wrap">
              {[["50", "States"], ["3,031", "Counties"], ["35,700", "Municipal & township"], ["12,500", "School districts"], ["39,500", "Special districts"]].map(([n, l]) => (
                <div key={l} className="stack" style={{ gap: 2 }}><span style={{ fontSize: 26, fontWeight: 800, color: "var(--gold-400)" }}>{n}</span><span className="t-xs" style={{ color: "var(--navy-300)", maxWidth: 96 }}>{l}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Entity directory teaser */}
      <section className="mk-section" style={{ padding: "56px 28px" }}>
        <div className="row between wrap" style={{ marginBottom: 20 }}>
          <div><div className="t-label" style={{ marginBottom: 6 }}>Entity directory</div><h2 className="t-h2">Find your government and start</h2></div>
          <Button variant="secondary" iconRight="arrow_right" onClick={() => go("entitypick")}>Browse all entities</Button>
        </div>
        <div className="grid grid-3">
          {reg.slice(0, 6).map(e => (
            <button key={e.id} className="card card-bd" onClick={() => go("entitypick")} style={{ textAlign: "left", cursor: "pointer" }}>
              <div className="row between" style={{ marginBottom: 10 }}>
                <span className="entity-seal" style={{ width: 34, height: 34, background: "var(--navy-100)", color: "var(--navy-700)" }}>{e.seal}</span>
                <ClaimChip claim={e.claim} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 2 }}>{e.name}</div>
              <div className="faint t-xs">{window.DATA.TYPE_META[e.type].label} · {e.state} · deadline {window.DATA.deadlineFor(e.pop).label}</div>
            </button>
          ))}
        </div>
        <Callout tone="navy" icon="lock"><b>We never publish a government’s compliance posture.</b> The public directory shows only the deadline and a “run a free scan” action — never another entity’s scan results. Urgency comes from the date, not from naming and shaming.</Callout>
      </section>

      <MkFooter go={go} />
    </div>
  );
}

/* ---------- Trust page shell ---------- */
function TrustPage({ go, eyebrow, title, intro, children, downloadLabel }) {
  return (
    <div style={{ background: "var(--canvas)", minHeight: "100vh" }}>
      <MkNav go={go} />
      <div className="mk-section" style={{ maxWidth: 880, padding: "44px 28px 64px" }}>
        <button className="btn btn-ghost btn-sm" onClick={() => go("landing")} style={{ paddingLeft: 0, marginBottom: 14 }}><Icon name="chevron_left" size={16} /> Back to home</button>
        <div className="t-label" style={{ marginBottom: 8 }}>{eyebrow}</div>
        <h1 className="t-h1" style={{ marginBottom: 12 }}>{title}</h1>
        <p className="t-body" style={{ color: "var(--text-secondary)", maxWidth: 660, marginBottom: 24 }}>{intro}</p>
        {downloadLabel && <Button variant="primary" icon="download" style={{ marginBottom: 24 }}>{downloadLabel}</Button>}
        {children}
      </div>
      <MkFooter go={go} />
    </div>
  );
}

function SecurityPage({ go }) {
  return (
    <TrustPage go={go} eyebrow="Trust" title="Security & data handling"
      intro="Written for an IT director’s checkbox review. Attest runs on encrypted, access-controlled infrastructure and reads your public documents — it does not modify your websites.">
      <div className="grid grid-2">
        {[
          { i: "lock", t: "Encryption", d: "TLS 1.2+ in transit, AES-256 at rest. Per-tenant data partition with row-level isolation." },
          { i: "shield", t: "Compliance", d: "SOC 2 Type II (annual). Subprocessor list and DPA available. US data residency." },
          { i: "users", t: "Access control", d: "Role-based access, SSO (Microsoft Entra ID, Google, Okta) on Standard+, enforceable MFA on Scale." },
          { i: "scan", t: "Polite crawler", d: "Rate-limited, robots.txt-aware, honest user-agent (AttestBot). Reads public documents only — never writes." },
          { i: "history", t: "Audit & retention", d: "Every auth and determination event is logged. Configurable retention; export anytime." },
          { i: "power", t: "Resilience", d: "Encrypted backups, status page, incident response with customer notification SLAs." },
        ].map(c => (
          <div key={c.t} className="card card-bd">
            <div className="row gap-10" style={{ marginBottom: 8 }}><span className="av" style={{ width: 34, height: 34, borderRadius: 8, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name={c.i} size={17} /></span><span className="t-title">{c.t}</span></div>
            <p className="muted t-sm">{c.d}</p>
          </div>
        ))}
      </div>
      <Callout tone="navy" icon="globe"><b>What our crawler does.</b> AttestBot fetches publicly linked documents at a polite rate, identifies itself, and respects robots.txt. If your IT team sees AttestBot traffic, it’s your scan — and you can pause it anytime.</Callout>
    </TrustPage>
  );
}

function AccessibilityPage({ go }) {
  return (
    <TrustPage go={go} eyebrow="Trust" title="Accessibility & VPAT"
      intro="A document-compliance product must itself be accessible. Attest conforms to WCAG 2.1 AA across the app, marketing pages, emails, and generated PDFs — and we publish our conformance report."
      downloadLabel="Download VPAT / ACR (2.1 AA)">
      <div className="card">
        <div className="card-hd"><span className="t-title">Conformance summary</span><span className="badge badge-green"><Icon name="check" size={12} /> WCAG 2.1 AA</span></div>
        <div className="card-bd" style={{ padding: 0 }}>
          {[
            ["Perceivable", "Text alternatives, captions, ≥4.5:1 text contrast, ≥3:1 non-text contrast, no color-only meaning."],
            ["Operable", "Full keyboard operation, visible focus, skip-to-content, no keyboard traps, motion gated to prefers-reduced-motion."],
            ["Understandable", "Plain-language UI, consistent navigation, labeled inputs, predictable components."],
            ["Robust", "Semantic HTML, ARIA where needed, tested with axe, WAVE, NVDA and VoiceOver."],
          ].map(([k, v], i) => (
            <div key={k} className="row gap-14" style={{ padding: "14px 20px", borderBottom: i < 3 ? "1px solid var(--border-subtle)" : "none" }}>
              <span className="badge badge-navy" style={{ flexShrink: 0, minWidth: 116, justifyContent: "center" }}>{k}</span>
              <span className="t-sm">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <Callout tone="gold" icon="award"><b>Found a barrier?</b> Email accessibility@attest.gov and we’ll respond within 2 business days. Our accessibility statement is linkable directly from procurement emails.</Callout>
    </TrustPage>
  );
}

function LegalPage({ go }) {
  return (
    <TrustPage go={go} eyebrow="Trust" title="Legal & privacy"
      intro="Attest is a compliance-management tool, not a law firm. We help you find, organize, and document decisions about your content — your staff and counsel make the legal determinations.">
      <div className="stack gap-16">
        <div className="card card-bd"><h3 className="t-title" style={{ marginBottom: 6 }}>Not legal advice</h3><p className="muted t-sm">Attest flags exception <em>candidates</em> using public regulatory criteria and records the determinations you make. Nothing in the product constitutes legal advice or an attorney-client relationship.</p></div>
        <div className="card card-bd"><h3 className="t-title" style={{ marginBottom: 6 }}>Privacy</h3><p className="muted t-sm">We process public documents and the account information you provide. We do not sell data. We never publish or share one entity’s scan results, inventory, or compliance posture with anyone outside that entity’s claimed workspace.</p></div>
        <div className="card card-bd"><h3 className="t-title" style={{ marginBottom: 6 }}>Terms</h3><p className="muted t-sm">Use of Attest is governed by our Terms of Service. Government cooperative-purchasing terms (e.g., Sourcewell) are available where applicable.</p></div>
      </div>
    </TrustPage>
  );
}

function CrawlerPage({ go }) {
  return (
    <TrustPage go={go} eyebrow="Trust" title="What our crawler does"
      intro="If your IT team notices AttestBot traffic, here’s exactly what it is and how to control it. Transparency here prevents a city IT director from treating a scan as an attack.">
      <div className="grid grid-2">
        {[
          ["Identifies itself", "User-agent: AttestBot/1.0 (+https://attest.gov/crawler)"],
          ["Respects robots.txt", "We honor crawl directives and disallow rules on your domains."],
          ["Polite rate", "Throttled requests with backoff; never a load spike."],
          ["Read-only", "Fetches publicly linked documents. Never logs in, never writes, never submits forms."],
          ["Scoped", "Only the hosts you confirm during scan setup."],
          ["Pausable", "Pause or stop a scan anytime from your workspace; allowlist AttestBot if needed."],
        ].map(([t, d]) => (
          <div key={t} className="card card-bd"><div className="row gap-8" style={{ marginBottom: 6 }}><Icon name="check_circle" size={17} style={{ color: "var(--green-600)" }} /><span className="t-title">{t}</span></div><p className="muted t-sm mono" style={{ fontSize: 12.5 }}>{d}</p></div>
        ))}
      </div>
    </TrustPage>
  );
}

Object.assign(window, { Landing, SecurityPage, AccessibilityPage, LegalPage, CrawlerPage, MkNav, MkFooter });
