/* ATTEST — self-serve funnel: scan request, async status, claim & verify,
   first-run, password reset, accept-invite */
const { useState: useF, useEffect: useFE } = React;

/* ============ Scan request — email capture (async expectation) ============ */
function ScanRequest({ entity, onSubmit, onBack, onDemo }) {
  const dl = window.DATA.deadlineFor(entity ? entity.pop : 60000);
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 560 }}>
        <div className="row gap-12" style={{ marginBottom: 16, justifyContent: "center" }}><Logo size={30} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
          <div className="card-hd"><FunnelStepper step={1} /></div>
          <div className="card-bd">
            <div className="row gap-12" style={{ marginBottom: 16 }}>
              <span className="entity-seal" style={{ width: 40, height: 40, background: "var(--navy-100)", color: "var(--navy-700)" }}>{entity ? entity.seal : "··"}</span>
              <div><div className="t-title">{entity ? entity.name : "Your entity"}</div><div className="faint t-xs">{entity ? window.DATA.TYPE_META[entity.type].label + " · " + entity.state : ""} · deadline {dl.label}</div></div>
            </div>
            <h2 className="t-h2" style={{ marginBottom: 6 }}>Where should we send your report?</h2>
            <p className="muted t-sm" style={{ marginBottom: 18 }}>A full crawl takes minutes to an hour. We’ll email you the moment it’s ready — no need to wait on this screen.</p>
            <div className="field"><label>Work email</label><input className="input" placeholder="you@yourgov.gov" defaultValue={entity && entity.domains ? "you@" + entity.domains[0] : ""} /><span className="hint">A government email (.gov/.us) both receives the report and pre-qualifies your claim later.</span></div>
            <div className="field"><label>Hosts to scan</label><textarea className="textarea" defaultValue={(entity && entity.domains ? entity.domains : ["www.yourgov.gov"]).join("\n")} /><span className="hint">We crawl these politely and read-only. <b>AttestBot</b> respects robots.txt.</span></div>
            <Callout tone="navy" icon="clock"><b>What happens next:</b> your scan is queued, then crawls each host, then we email a link to your exposure report. You can claim your workspace from that email.</Callout>
          </div>
          <div className="modal-ft">
            <Button variant="ghost" onClick={onBack}>Back</Button>
            <div className="grow" />
            <Button variant="secondary" icon="bolt" onClick={onDemo}>Watch a live demo scan</Button>
            <Button variant="primary" icon="mail" onClick={onSubmit}>Email me my report</Button>
          </div>
        </div>
        <p className="faint t-xs center" style={{ marginTop: 12 }}>Free · no card · we never publish your results</p>
      </div>
    </div>
  );
}

/* ============ Async scan status (honest path) ============ */
function ScanStatus({ entity, onReady, onClose }) {
  const baseHosts = window.DATA.SCAN_HOSTS;
  const doms = entity && entity.domains ? entity.domains : null;
  const hosts = baseHosts.map((h, i) => ({ ...h, host: doms ? (doms[i % doms.length] + (i >= doms.length ? "/section" + i : "")) : h.host }));
  const [tick, setTick] = useF(0);
  useFE(() => { const t = setInterval(() => setTick(v => v + 1), 1000); return () => clearInterval(t); }, []);
  const found = 1240 + 312 + 740 + tick * 23;
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 600 }}>
        <div className="row gap-12" style={{ marginBottom: 16, justifyContent: "center" }}><Logo size={30} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
          <div className="card-hd"><FunnelStepper step={1} /><span className="badge badge-navy"><span className="dot" style={{ background: "var(--navy-500)" }} /> Scanning</span></div>
          <div className="card-bd">
            <div className="row between" style={{ marginBottom: 4 }}>
              <h2 className="t-h2">Scanning {entity ? entity.name : "your entity"}</h2>
              <span className="faint t-sm">queued 2 min ago</span>
            </div>
            <p className="muted t-sm" style={{ marginBottom: 18 }}>You don’t need to wait — we’ll email you when it’s ready. Here’s live progress in the meantime.</p>

            <div className="stack gap-10" style={{ marginBottom: 18 }}>
              {hosts.map((h, i) => {
                const live = i === 2 ? Math.min(98, h.pct + tick * 4) : h.pct;
                return (
                  <div key={h.host} className="card" style={{ padding: 12, borderColor: "var(--border-subtle)" }}>
                    <div className="row between" style={{ marginBottom: h.state === "queued" ? 0 : 8 }}>
                      <div className="row gap-8"><Icon name={h.state === "done" ? "check_circle" : h.state === "crawling" ? "globe" : "clock"} size={16} style={{ color: h.state === "done" ? "var(--green-600)" : h.state === "crawling" ? "var(--navy-600)" : "var(--text-tertiary)" }} /><span className="mono t-sm" style={{ fontWeight: 600 }}>{h.host}</span></div>
                      <div className="row gap-8"><StatusPill status={h.state} />{h.found > 0 && <span className="faint t-xs t-num">{h.found.toLocaleString()} docs</span>}</div>
                    </div>
                    {h.state !== "queued" && <ProgressBar value={h.state === "done" ? 100 : live} tone={h.state === "done" ? "green" : ""} thin />}
                  </div>
                );
              })}
            </div>

            <div className="row between" style={{ padding: "14px 16px", background: "var(--navy-50)", borderRadius: "var(--r-md)" }}>
              <div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Documents discovered so far</span><span className="t-h2 t-num">{found.toLocaleString()}</span></div>
              <div className="stack" style={{ gap: 1, textAlign: "right" }}><span className="faint t-xs">Partial results</span><span className="t-sm strong">visible as they land</span></div>
            </div>
          </div>
          <div className="modal-ft">
            <Button variant="ghost" onClick={onClose}>I’ll wait for the email</Button>
            <div className="grow" />
            <Button variant="primary" iconRight="arrow_right" onClick={onReady}>Skip to finished report (demo)</Button>
          </div>
        </div>
        <Callout tone="gold" icon="refresh" >A scan for this entity ran recently? Second visitors see “last scanned {window.DATA.KPI.rescanLast}” and get the existing report after verifying — we don’t re-crawl needlessly.</Callout>
      </div>
    </div>
  );
}

/* ============ Claim & verify (3-rung ladder + pending state) ============ */
function ClaimVerify({ entity, email, onVerified, onPending, onBack }) {
  const [rung, setRung] = useF(null);
  const domain = (email && email.split("@")[1]) || (entity && entity.domains && entity.domains[0]) || "yourgov.gov";
  const domainMatch = entity && entity.domains && entity.domains.some(d => domain.endsWith(d));
  const RUNGS = [
    { key: "domain", icon: "bolt", t: "Email-domain match", sub: "Instant", d: "Your work email domain matches a verified domain for this entity.", instant: true, avail: !!domainMatch },
    { key: "inbox", icon: "mail", t: "Inbox proof", sub: "~2 minutes", d: "We email a verification link to a generic official address you control (clerk@, info@).", instant: false, avail: true },
    { key: "manual", icon: "doc", t: "Manual review", sub: "1 business day", d: "Upload a letter on official letterhead, or give a phone number listed on your official site. Reviewed by Attest staff.", instant: false, avail: true },
  ];
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 600 }}>
        <div className="row gap-12" style={{ marginBottom: 16, justifyContent: "center" }}><Logo size={30} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
          <div className="card-hd"><FunnelStepper step={3} /></div>
          <div className="card-bd">
            <div className="row gap-12" style={{ marginBottom: 14 }}>
              <span className="entity-seal" style={{ width: 40, height: 40, background: "var(--gold-500)", color: "var(--navy-900)" }}>{entity ? entity.seal : "··"}</span>
              <div><div className="t-title">Claim {entity ? entity.name : "this entity"}</div><div className="faint t-xs">Claiming unlocks the full inventory, triage and sign-offs. The first verified claimant becomes Workspace Admin.</div></div>
            </div>
            <p className="muted t-sm" style={{ marginBottom: 16 }}>Anyone can scan a public website. Claiming the workspace requires proving you work for this entity — choose a path:</p>
            <div className="stack gap-10">
              {RUNGS.map(r => (
                <button key={r.key} className="card" onClick={() => r.avail && setRung(r.key)} disabled={!r.avail}
                  style={{ padding: 14, textAlign: "left", cursor: r.avail ? "pointer" : "not-allowed", opacity: r.avail ? 1 : .55, borderColor: rung === r.key ? "var(--navy-500)" : "var(--border-subtle)", boxShadow: rung === r.key ? "var(--shadow-focus)" : "var(--shadow-xs)" }}>
                  <div className="row between gap-12">
                    <div className="row gap-12" style={{ minWidth: 0 }}><span className="av" style={{ width: 36, height: 36, borderRadius: 9, background: "var(--navy-50)", color: "var(--navy-700)", flexShrink: 0 }}><Icon name={r.icon} size={18} /></span>
                      <div className="stack" style={{ gap: 5, minWidth: 0 }}><div className="row gap-8 wrap"><span className="t-title" style={{ whiteSpace: "nowrap" }}>{r.t}</span><span className="badge badge-neutral">{r.sub}</span>{r.key === "domain" && (domainMatch ? <span className="badge badge-green">@{entity.domains[0]} matches</span> : <span className="badge badge-amber">no domain match</span>)}</div><p className="muted t-sm">{r.d}</p></div>
                    </div>
                    <Icon name={rung === r.key ? "check_circle" : "chevron_right"} size={18} style={{ color: rung === r.key ? "var(--green-600)" : "var(--text-tertiary)", flexShrink: 0 }} />
                  </div>
                  {rung === r.key && r.key === "manual" && (
                    <div style={{ marginTop: 12, borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
                      <div style={{ border: "2px dashed var(--border-strong)", borderRadius: "var(--r-md)", padding: 18, textAlign: "center", background: "var(--ink-50)" }}><Icon name="upload" size={22} style={{ color: "var(--text-tertiary)" }} /><div className="t-sm" style={{ fontWeight: 600, marginTop: 6 }}>Upload letterhead PDF</div></div>
                      <div className="field" style={{ marginTop: 12 }}><label>or official phone number listed on your site</label><input className="input" placeholder="(615) 555-0148" /></div>
                    </div>
                  )}
                  {rung === r.key && r.key === "inbox" && (
                    <div style={{ marginTop: 12, borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
                      <div className="field" style={{ margin: 0 }}><label>Send verification link to</label><select className="select"><option>clerk@{entity ? entity.domains[0] : "yourgov.gov"}</option><option>info@{entity ? entity.domains[0] : "yourgov.gov"}</option><option>webmaster@{entity ? entity.domains[0] : "yourgov.gov"}</option></select></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="modal-ft">
            <Button variant="ghost" onClick={onBack}>Back</Button>
            <div className="grow" />
            {rung === "domain"
              ? <Button variant="primary" icon="bolt" disabled={!domainMatch} onClick={onVerified}>Verify instantly &amp; open workspace</Button>
              : rung
                ? <Button variant="primary" icon="mail" onClick={onPending}>{rung === "manual" ? "Submit for review" : "Send verification link"}</Button>
                : <Button variant="primary" disabled>Choose a verification path</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ Claim pending state (read-only while waiting) ============ */
function ClaimPending({ entity, onContinue }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 540 }} className="center">
        <div className="av" style={{ width: 60, height: 60, borderRadius: 15, background: "var(--amber-50)", color: "var(--amber-700)", margin: "0 auto 18px" }}><Icon name="clock" size={30} /></div>
        <h1 className="t-h1" style={{ marginBottom: 10 }}>Claim submitted — under review</h1>
        <p className="t-body muted" style={{ maxWidth: 440, margin: "0 auto 22px" }}>We’re verifying you work for <b>{entity ? entity.name : "this entity"}</b>. Most manual reviews finish within one business day. We’ll email you the moment it’s approved.</p>
        <div className="card card-bd" style={{ textAlign: "left", marginBottom: 20 }}>
          <div className="kv"><span className="k">Entity</span><span className="v">{entity ? entity.name : "—"}</span></div>
          <div className="kv"><span className="k">Verification path</span><span className="v">Manual review (letterhead)</span></div>
          <div className="kv"><span className="k">Status</span><span className="v"><span className="badge badge-amber"><Icon name="clock" size={12} /> Pending · est. 1 business day</span></span></div>
        </div>
        <Callout tone="navy" icon="eye"><b>You can keep exploring while you wait.</b> Your exposure report and a read-only inventory are available now — triage, rules and sign-offs unlock once your claim is approved.</Callout>
        <Button variant="primary" size="lg" iconRight="arrow_right" onClick={onContinue} style={{ marginTop: 18 }}>Browse my report (read-only)</Button>
      </div>
    </div>
  );
}

/* ============ First-run checklist + Solo/Team chooser ============ */
function FirstRun({ entity, onMode, onDone }) {
  const [mode, setMode] = useF("solo");
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 620 }}>
        <div className="row gap-12" style={{ marginBottom: 16, justifyContent: "center" }}><Logo size={30} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
          <div className="card-hd"><FunnelStepper step={4} /><span className="badge badge-green"><Icon name="check" size={12} /> Workspace created</span></div>
          <div className="card-bd">
            <h2 className="t-h2" style={{ marginBottom: 4 }}>Welcome to {entity ? entity.name : "your workspace"}</h2>
            <p className="muted" style={{ marginBottom: 18 }}>Your scan is loaded. One choice, then a short checklist on your Home.</p>
            <div className="t-label" style={{ marginBottom: 8 }}>How is your team set up?</div>
            <div className="grid grid-2" style={{ gap: 12, marginBottom: 18 }}>
              {[
                { key: "solo", t: "Solo mode", d: "One person does it all. Unified to-do list; signatures still name your acting capacity.", i: "user" },
                { key: "team", t: "Team mode", d: "Coordinator, counsel, web, owners. Role-based queues and sign-off routing.", i: "users" },
              ].map(o => (
                <button key={o.key} className="card" onClick={() => setMode(o.key)} style={{ padding: 16, textAlign: "left", cursor: "pointer", borderColor: mode === o.key ? "var(--navy-600)" : "var(--border-subtle)", boxShadow: mode === o.key ? "var(--shadow-focus)" : "var(--shadow-xs)" }}>
                  <div className="row between" style={{ marginBottom: 8 }}><span className="av" style={{ width: 34, height: 34, borderRadius: 8, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name={o.i} size={17} /></span>{mode === o.key && <Icon name="check_circle" size={18} style={{ color: "var(--green-600)" }} />}</div>
                  <div className="t-title">{o.t}</div><p className="muted t-sm" style={{ marginTop: 3 }}>{o.d}</p>
                </button>
              ))}
            </div>
            <div className="t-label" style={{ marginBottom: 8 }}>Your first-run checklist (lives on Home)</div>
            <div className="stack gap-8">
              {["Confirm scan sources", mode === "solo" ? "You’re set as Solo operator" : "Invite your counsel", "Review your first recommendation", "Sign your first rule"].map((s, i) => (
                <div key={i} className="row gap-10"><span className="ph-ico" style={{ width: 22, height: 22, fontSize: 11 }}>{i + 1}</span><span className="t-sm">{s}</span></div>
              ))}
            </div>
          </div>
          <div className="modal-ft"><div className="grow" /><Button variant="primary" size="lg" iconRight="arrow_right" onClick={() => { onMode(mode); onDone(); }}>Enter {entity ? entity.short || "workspace" : "workspace"}</Button></div>
        </div>
      </div>
    </div>
  );
}

/* ============ Password reset ============ */
function ResetPassword({ onBack, onSent }) {
  const [sent, setSent] = useF(false);
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <AuthBrand />
      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)" }}>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 12, paddingLeft: 0 }}><Icon name="chevron_left" size={16} /> Back to sign in</button>
          {!sent ? (
            <React.Fragment>
              <h2 className="t-h2" style={{ marginBottom: 6 }}>Reset your password</h2>
              <p className="muted" style={{ marginBottom: 22 }}>We’ll email you a secure reset link.</p>
              <div className="field"><label>Work email</label><input className="input" placeholder="you@yourgov.gov" /></div>
              <Button variant="primary" size="lg" className="btn-block" icon="mail" onClick={() => setSent(true)}>Send reset link</Button>
            </React.Fragment>
          ) : (
            <div className="center">
              <div className="av" style={{ width: 52, height: 52, borderRadius: 13, background: "var(--green-50)", color: "var(--green-600)", margin: "0 auto 14px" }}><Icon name="check_circle" size={26} /></div>
              <h2 className="t-h2" style={{ marginBottom: 6 }}>Check your inbox</h2>
              <p className="muted" style={{ marginBottom: 18 }}>If an account exists, a reset link is on its way.</p>
              <Button variant="secondary" onClick={onBack}>Back to sign in</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ Accept invite (invited counsel first-run) ============ */
function AcceptInvite({ onAccept }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <AuthBrand />
      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)", overflow: "auto" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div className="badge badge-gold" style={{ marginBottom: 14 }}><Icon name="mail" size={13} /> You’ve been invited</div>
          <h2 className="t-h2" style={{ marginBottom: 6 }}>Dana Whitfield invited you to Metro Nashville on Attest</h2>
          <p className="muted" style={{ marginBottom: 18 }}>You’re being added as <b>Counsel</b> — you’ll review and sign exception determinations. Attest records; it never gives legal advice.</p>
          <Callout tone="navy" icon="gavel"><b>What “Counsel” means here:</b> the engine proposes exception <em>candidates</em>; your signature turns a proposal into a determination of record, attributed to you with a timestamp.</Callout>
          <div className="field" style={{ marginTop: 16 }}><label>Full name</label><input className="input" defaultValue="Marcus Reyes" /></div>
          <div className="field"><label>Set a password</label><input className="input" type="password" placeholder="••••••••••" /></div>
          <Button variant="primary" size="lg" className="btn-block" iconRight="arrow_right" onClick={onAccept}>Accept &amp; go to my first sign-off</Button>
          <p className="faint t-xs center" style={{ marginTop: 12 }}>Role pre-assigned by your Workspace Admin · invited to a sign-off</p>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ScanRequest, ScanStatus, ClaimVerify, ClaimPending, FirstRun, ResetPassword, AcceptInvite });
