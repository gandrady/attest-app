/* ATTEST — role-aware Home + journey stepper */

function PhaseStepper({ compact }) {
  const P = window.DATA.PHASES;
  return (
    <div className="journey" role="list" aria-label="Compliance journey phases">
      {P.map((p, i) => (
        <div key={p.key} className={"phase" + (p.state === "done" ? " done" : p.state === "cur" ? " cur" : "")} role="listitem">
          <div className="ph-top">
            <span className="ph-ico">{p.state === "done" ? <Icon name="check" size={14} /> : p.n}</span>
            <span className="ph-name">{p.name}</span>
          </div>
          {!compact && <span className="ph-sub">{p.sub}</span>}
          <ProgressBar value={p.pct} tone={p.state === "done" ? "green" : ""} thin />
        </div>
      ))}
    </div>
  );
}

const ACTIONS_BY_ROLE = {
  coordinator: [
    { icon: "gavel", tone: "gold", title: "Counsel has 2 rules waiting 6 days", detail: "The archived-content rule (214 docs, −$31K) is the biggest single move in your program. A nudge clears it.", cta: "Nudge counsel", route: "signoffs", impact: "−$31K exposure" },
    { icon: "sparkle", tone: "engine", title: "4 recommendation cards are ready to act on", detail: "The engine pre-computed your highest-impact bulk actions. Accepting all four moves you from 38% → 62% triaged.", cta: "Review recommendations", route: "recommendations", impact: "+24% triaged" },
    { icon: "users", tone: "navy", title: "9 departments still have no named owner", detail: "Public Works, Parks and Water Services are unassigned — 149 documents with no accountable person.", cta: "Assign owners", route: "settings", impact: "Phase 2 gap" },
  ],
  counsel: [
    { icon: "gavel", tone: "gold", title: "3 items in your sign-off queue", detail: "Two bulk rules and one classification override. Each shows the engine’s rationale and a document sample — clear them in minutes.", cta: "Open sign-off queue", route: "signoffs", impact: "214 docs pending" },
    { icon: "shield", tone: "navy", title: "Your evidence trail is complete and current", detail: "Every determination you’ve signed is timestamped and bound to your account. Export anytime for DOJ or a plaintiff’s counsel.", cta: "View audit trail", route: "reports", impact: "defensible" },
  ],
  web: [
    { icon: "wrench", tone: "navy", title: "88 active forms are routed and ready to work", detail: "61 simple forms → HTML conversion, 27 complex → vendor packet (auto-generated). These can never qualify for an exception.", cta: "Open remediation", route: "remediation", impact: "highest-risk first" },
    { icon: "html", tone: "engine", title: "53 ordinances queued for conversion review", detail: "The conversion agent produced semantic HTML. Compare against the original and approve, edit or reject before publishing.", cta: "Review conversions", route: "remediation", impact: "−$9.2K exposure" },
    { icon: "package", tone: "gold", title: "Vendor packet ready to send", detail: "27 complex forms bundled with page counts, complexity tiers and benchmark cost. One export, ready for procurement.", cta: "Open packet", route: "remediation", impact: "est. $X at benchmark" },
  ],
  owner: [
    { icon: "calendar", tone: "amber", title: "Confirm posting dates on 12 documents", detail: "Exceptions can’t be evaluated until these dates are confirmed. The engine couldn’t extract them reliably — you can in two minutes.", cta: "Confirm dates", route: "work", impact: "unblocks exceptions" },
    { icon: "check_circle", tone: "navy", title: "Verify 3 document removals", detail: "These were dispositioned remove + log. Confirm they’re down and the request-access log is linked.", cta: "Verify removals", route: "work", impact: "Phase 4" },
  ],
  viewer: [
    { icon: "doc", tone: "navy", title: "Q2 program status is ready for council", detail: "Burn-down, % triaged, high-risk remaining and who signed what — formatted for a council packet.", cta: "Open council report", route: "reports", impact: "presentation-ready" },
    { icon: "award", tone: "gold", title: "Department maturity scorecard", detail: "See which departments are ahead and which need attention, scored against the five-phase model.", cta: "View scorecard", route: "program", impact: "by department" },
  ],
};

function ActionCard({ a, go, idx }) {
  return (
    <div className="card fade-up" style={{ padding: 18, display: "flex", gap: 14, alignItems: "flex-start", animationDelay: (idx * 60) + "ms" }}>
      <div className="av" style={{ width: 40, height: 40, borderRadius: 10, background: "var(--" + (a.tone === "engine" ? "engine" : a.tone) + "-50)", color: "var(--" + (a.tone === "engine" ? "engine" : a.tone) + "-700)", flexShrink: 0 }}>
        <Icon name={a.icon} size={20} />
      </div>
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="row between gap-12" style={{ marginBottom: 4 }}>
          <h4 className="t-title">{a.title}</h4>
          <span className="badge badge-neutral" style={{ flexShrink: 0 }}>{a.impact}</span>
        </div>
        <p className="muted t-sm" style={{ marginBottom: 12 }}>{a.detail}</p>
        <Button variant={a.tone === "gold" ? "gold" : "secondary"} size="sm" iconRight="arrow_right" onClick={() => go(a.route)}>{a.cta}</Button>
      </div>
    </div>
  );
}

function Home({ user, go }) {
  const K = window.DATA.KPI, E = window.DATA.ENTITY;
  const actions = ACTIONS_BY_ROLE[user.roleKey] || ACTIONS_BY_ROLE.coordinator;
  const days = daysTo(E.deadlineISO);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <div className="page fade-up">
      <div className="row between wrap gap-16" style={{ marginBottom: 18 }}>
        <div className="stack" style={{ gap: 6 }}>
          <div className="t-label">{greet}</div>
          <h1 className="t-h1">{user.name.split(" ")[0]}, here’s what moves your program forward today.</h1>
          <p className="muted">You’re in <b>Phase 2–3</b> of the Metro Nashville compliance journey. {user.roleKey === "coordinator" ? "Three actions below have the highest impact." : "Here’s your queue, scoped to your role."}</p>
        </div>
      </div>

      <PhaseStepper />

      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr", marginTop: 22, alignItems: "start" }}>
        {/* Next best actions */}
        <div className="stack gap-12">
          <div className="row between" style={{ marginBottom: 2 }}>
            <h3 className="t-h3">Your next best actions</h3>
            <span className="badge badge-engine"><Icon name="cpu" size={13} /> Prioritized by the engine</span>
          </div>
          {actions.map((a, i) => <ActionCard key={i} a={a} go={go} idx={i} />)}
        </div>

        {/* Progress snapshot */}
        <div className="stack gap-16">
          <div className="card">
            <div className="card-hd"><span className="t-title">Progress snapshot</span><Icon name="trend_down" size={17} style={{ color: "var(--green-600)" }} /></div>
            <div className="card-bd stack gap-16">
              <div>
                <div className="row between" style={{ marginBottom: 6 }}><span className="t-sm muted">Triaged</span><span className="t-num strong">{K.triagedPct}%</span></div>
                <ProgressBar value={K.triagedPct} />
                <div className="faint t-xs" style={{ marginTop: 5 }}>{Math.round(K.documents * K.triagedPct / 100)} of {K.documents} documents decided</div>
              </div>
              <div>
                <div className="row between" style={{ marginBottom: 6 }}><span className="t-sm muted">Exposure burned down</span><span className="t-num strong" style={{ color: "var(--green-600)" }}>{moneyK(K.burnedExposure)}</span></div>
                <ProgressBar value={(K.burnedExposure / 271000) * 100} tone="green" />
                <div className="faint t-xs" style={{ marginTop: 5 }}>{moneyK(K.exposureMid)} open · down from {moneyK(271000)} in January</div>
              </div>
              <div className="divider" style={{ margin: "2px 0" }} />
              <div className="row between">
                <div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Days to deadline</span><span className="t-h2 t-num" style={{ color: "var(--gold-700)" }}>{days}</span></div>
                <div className="stack" style={{ gap: 1, textAlign: "right" }}><span className="faint t-xs">Owners assigned</span><span className="t-h2 t-num">{K.departmentsAssigned}/{K.departmentsTotal}</span></div>
              </div>
              <Button variant="secondary" className="btn-block" iconRight="arrow_right" onClick={() => go("program")}>Open program dashboard</Button>
            </div>
          </div>

          <Callout tone="navy" icon="shield"><b>Defensibility is on.</b> Every action you take is recorded with your name, role and a timestamp — your evidence trail builds itself.</Callout>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Home, PhaseStepper, ACTIONS_BY_ROLE });
