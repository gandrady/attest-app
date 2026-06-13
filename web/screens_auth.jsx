/* ATTEST — Auth, onboarding wizard, scan, exposure reveal */

function daysTo(iso) {
  const ms = new Date(iso + "T00:00:00") - new Date();
  return Math.max(0, Math.round(ms / 86400000));
}

/* ============ Sign in ============ */
function SignIn({ onSignIn, onSignUp, onReset, onInvite }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <div style={{ background: "var(--navy-900)", color: "#fff", padding: "56px 60px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: .06, backgroundImage: "linear-gradient(var(--navy-200) 1px,transparent 1px),linear-gradient(90deg,var(--navy-200) 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="row gap-12" style={{ position: "relative" }}>
          <Logo size={40} />
          <div className="stack" style={{ gap: 1 }}>
            <span style={{ fontSize: 23, fontWeight: 800, letterSpacing: "-.02em" }}>Attest</span>
            <span className="brand-sub">ADA Title II Compliance</span>
          </div>
        </div>
        <div style={{ position: "relative", maxWidth: 460 }}>
          <h1 style={{ fontSize: 40, lineHeight: 1.08, fontWeight: 800, letterSpacing: "-.022em", marginBottom: 18 }}>
            Don’t just see the problem.<br /><span style={{ color: "var(--gold-400)" }}>Get guided through solving it.</span>
          </h1>
          <p style={{ fontSize: 16.5, lineHeight: 1.6, color: "var(--navy-200)" }}>
            Inventory every document across your CMS, board portals and Legistar — then let the engine triage the backlog into defensible dispositions, bulk-first, with a named signature on every legal call.
          </p>
          <div className="row gap-20" style={{ marginTop: 30 }}>
            {[["831", "documents found"], ["$187K", "open exposure"], ["38%", "triaged so far"]].map(([n, l]) => (
              <div key={l} className="stack" style={{ gap: 2 }}>
                <span style={{ fontSize: 26, fontWeight: 800, color: "#fff" }}>{n}</span>
                <span style={{ fontSize: 12.5, color: "var(--navy-300)" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "relative", fontSize: 12.5, color: "var(--navy-400)" }}>
          Not legal advice. Attest flags exception <em>candidates</em> and records the determinations your counsel makes.
        </div>
      </div>

      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)" }}>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <h2 className="t-h2" style={{ marginBottom: 6 }}>Sign in</h2>
          <p className="muted" style={{ marginBottom: 24 }}>Welcome back to Metro Nashville’s program.</p>
          <div className="field"><label>Work email</label><input className="input" defaultValue="dwhitfield@nashville.gov" /></div>
          <div className="field"><div className="row between"><label>Password</label><a href="#" onClick={e => { e.preventDefault(); onReset && onReset(); }} className="t-xs" style={{ fontWeight: 600 }}>Forgot?</a></div><input className="input" type="password" defaultValue="••••••••••" /></div>
          <Button variant="primary" size="lg" className="btn-block" onClick={onSignIn} style={{ marginTop: 6 }}>Sign in</Button>
          <div className="row gap-12" style={{ margin: "18px 0" }}><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /><span className="faint t-xs">OR</span><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /></div>
          <Button variant="secondary" size="lg" className="btn-block" icon="building">Continue with government SSO</Button>
          <div className="card" style={{ marginTop: 22, padding: 16, background: "var(--gold-50)", borderColor: "var(--gold-200)" }}>
            <div className="row gap-8" style={{ marginBottom: 6 }}><Icon name="scan" size={17} style={{ color: "var(--gold-700)" }} /><span style={{ fontWeight: 700, fontSize: 14, color: "var(--gold-700)" }}>New here?</span></div>
            <p className="t-sm" style={{ color: "var(--gold-700)", marginBottom: 12 }}>Run a free exposure scan — see your document count, high-risk forms and dollar range in minutes.</p>
            <Button variant="gold" className="btn-block" icon="bolt" onClick={onSignUp}>Create account &amp; scan free</Button>
          </div>
          <p className="center t-sm muted" style={{ marginTop: 18 }}>New to Attest? <a href="#" onClick={e => { e.preventDefault(); onSignUp(); }} style={{ fontWeight: 650 }}>Create an account</a></p>
          <p className="center t-xs faint" style={{ marginTop: 6 }}>Invited by a colleague? <a href="#" onClick={e => { e.preventDefault(); onInvite && onInvite(); }} style={{ fontWeight: 600 }}>Accept your invite</a></p>
        </div>
      </div>
    </div>
  );
}

/* ============ Shared brand panel ============ */
function AuthBrand() {
  return (
    <div style={{ background: "var(--navy-900)", color: "#fff", padding: "56px 60px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: .06, backgroundImage: "linear-gradient(var(--navy-200) 1px,transparent 1px),linear-gradient(90deg,var(--navy-200) 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
      <div className="row gap-12" style={{ position: "relative" }}>
        <Logo size={40} />
        <div className="stack" style={{ gap: 1 }}><span style={{ fontSize: 23, fontWeight: 800, letterSpacing: "-.02em" }}>Attest</span><span className="brand-sub">ADA Title II Compliance</span></div>
      </div>
      <div style={{ position: "relative", maxWidth: 460 }}>
        <h1 style={{ fontSize: 40, lineHeight: 1.08, fontWeight: 800, letterSpacing: "-.022em", marginBottom: 18 }}>Self-serve compliance,<br /><span style={{ color: "var(--gold-400)" }}>from scan to defensible.</span></h1>
        <p style={{ fontSize: 16.5, lineHeight: 1.6, color: "var(--navy-200)" }}>Sign up, pick your entity, and get a free inventory and exposure scan in minutes — no sales call, no card to start.</p>
        <div className="row gap-20" style={{ marginTop: 30 }}>
          {[["90,800+", "US entities covered"], ["5", "legal exceptions modeled"], ["Free", "first exposure scan"]].map(([n, l]) => (
            <div key={l} className="stack" style={{ gap: 2 }}><span style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>{n}</span><span style={{ fontSize: 12.5, color: "var(--navy-300)" }}>{l}</span></div>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", fontSize: 12.5, color: "var(--navy-400)" }}>Not legal advice. Attest flags exception <em>candidates</em> and records the determinations your counsel makes.</div>
    </div>
  );
}

/* ============ Sign up (account creation) ============ */
function SignUp({ onAccount, onBack }) {
  const [role, setRole] = useState("coordinator");
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <AuthBrand />
      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)", overflow: "auto" }}>
        <div style={{ width: "100%", maxWidth: 404 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 12, paddingLeft: 0 }}><Icon name="chevron_left" size={16} /> Back to sign in</button>
          <div className="t-label" style={{ marginBottom: 6 }}>Step 1 of 2 · Create account</div>
          <h2 className="t-h2" style={{ marginBottom: 6 }}>Create your account</h2>
          <p className="muted" style={{ marginBottom: 22 }}>Free to start — inventory and exposure scan included, no card required.</p>
          <div className="field"><label>Full name</label><input className="input" placeholder="Dana Whitfield" /></div>
          <div className="field"><label>Work email</label><input className="input" placeholder="you@yourgov.gov" /><span className="hint">Use your government email so we can verify your entity.</span></div>
          <div className="grid grid-2" style={{ gap: 14 }}>
            <div className="field"><label>Password</label><input className="input" type="password" placeholder="••••••••" /></div>
            <div className="field"><label>Confirm</label><input className="input" type="password" placeholder="••••••••" /></div>
          </div>
          <div className="field"><label>Your role</label>
            <select className="select" value={role} onChange={e => setRole(e.target.value)}>
              <option value="coordinator">ADA / Title II Coordinator</option>
              <option value="counsel">Counsel / City Attorney</option>
              <option value="web">Web / Digital Comms Manager</option>
              <option value="owner">Department content owner</option>
              <option value="viewer">Executive / Council (viewer)</option>
            </select>
            <span className="hint">Sign-off authority on exceptions is limited to Counsel and Coordinator.</span>
          </div>
          <label className="row gap-8" style={{ margin: "4px 0 16px", alignItems: "flex-start" }}><input type="checkbox" className="checkbox" defaultChecked style={{ marginTop: 2 }} /><span className="t-xs muted">I understand Attest records determinations and never provides legal advice.</span></label>
          <Button variant="primary" size="lg" className="btn-block" iconRight="arrow_right" onClick={onAccount}>Create account</Button>
          <div className="row gap-12" style={{ margin: "16px 0" }}><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /><span className="faint t-xs">OR</span><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /></div>
          <Button variant="secondary" size="lg" className="btn-block" icon="building">Sign up with government SSO</Button>
        </div>
      </div>
    </div>
  );
}

/* ============ Entity picker (public-entity directory) ============ */
const ENTITY_TYPES = [
  { key: "all", label: "All", n: "90,800+" },
  { key: "state", label: "States", n: "50" },
  { key: "county", label: "Counties", n: "3,031" },
  { key: "municipality", label: "Municipal & township", n: "35,700" },
  { key: "school", label: "School districts", n: "12,500" },
  { key: "special", label: "Special districts", n: "39,500" },
];
const TYPE_LABEL = { state: "State", county: "County", municipality: "Municipal / township", school: "School district", special: "Special district" };
const DIRECTORY = [
  { name: "Metro Nashville–Davidson County", type: "county", state: "TN", pop: "715,884 residents", seal: "MN", existing: true },
  { name: "State of Colorado", type: "state", state: "CO", pop: "5,773,714 residents", seal: "CO" },
  { name: "State of California", type: "state", state: "CA", pop: "39,029,342 residents", seal: "CA" },
  { name: "Cook County", type: "county", state: "IL", pop: "5,109,292 residents", seal: "CC" },
  { name: "Maricopa County", type: "county", state: "AZ", pop: "4,420,568 residents", seal: "MC" },
  { name: "City of Denver", type: "municipality", state: "CO", pop: "713,252 residents", seal: "DE" },
  { name: "City of Austin", type: "municipality", state: "TX", pop: "974,447 residents", seal: "AU" },
  { name: "Town of Brookline", type: "municipality", state: "MA", pop: "63,191 residents", seal: "BR" },
  { name: "City of Murfreesboro", type: "municipality", state: "TN", pop: "152,769 residents", seal: "MB" },
  { name: "Denver Public Schools", type: "school", state: "CO", pop: "88,000 students", seal: "DP" },
  { name: "Williamson County Schools", type: "school", state: "TN", pop: "41,000 students", seal: "WC" },
  { name: "Los Angeles Unified School District", type: "school", state: "CA", pop: "538,000 students", seal: "LA" },
  { name: "Metropolitan Water Reclamation District", type: "special", state: "IL", pop: "5.2M served", seal: "MW" },
  { name: "Harris County Flood Control District", type: "special", state: "TX", pop: "4.7M served", seal: "HC" },
  { name: "Bay Area Rapid Transit District", type: "special", state: "CA", pop: "transit district", seal: "BA" },
];

function EntityPicker({ onPick, onBack }) {
  const [q, setQ] = useState("");
  const [t, setT] = useState("all");
  const res = DIRECTORY.filter(e => (t === "all" || e.type === t) && (!q || e.name.toLowerCase().includes(q.toLowerCase()) || e.state.toLowerCase() === q.toLowerCase()));
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 720 }}>
        <div className="row gap-12" style={{ marginBottom: 18, justifyContent: "center" }}><Logo size={30} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)", overflow: "hidden" }}>
          <div className="card-bd" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
            <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 10, paddingLeft: 0 }}><Icon name="chevron_left" size={16} /> Back</button>
            <div className="t-label">Step 2 of 2 · Choose entity</div>
            <h2 className="t-h2" style={{ margin: "4px 0 5px" }}>Which public entity do you work with?</h2>
            <p className="muted t-sm">Search 90,800+ US governments — 50 states, 3,031 counties, 35,700 municipal &amp; township governments, 12,500 school districts and 39,500 special districts.</p>
            <div className="searchbox" style={{ marginTop: 14 }}><Icon name="search" size={16} /><input autoFocus placeholder="Search by entity name or state…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search public entities" /></div>
            <div className="row gap-8 wrap" style={{ marginTop: 12 }}>
              {ENTITY_TYPES.map(et => (<button key={et.key} className={"chip" + (t === et.key ? " on" : "")} onClick={() => setT(et.key)}>{et.label} <span style={{ opacity: .55, marginLeft: 2 }}>{et.n}</span></button>))}
            </div>
          </div>
          <div style={{ maxHeight: 332, overflow: "auto" }}>
            {res.length === 0 && (
              <div className="card-bd center" style={{ padding: 28 }}>
                <Icon name="search" size={26} style={{ color: "var(--text-tertiary)" }} />
                <div style={{ fontWeight: 650, marginTop: 8 }}>No match for “{q}”</div>
                <p className="muted t-sm" style={{ margin: "4px 0 12px" }}>Your entity may not be indexed yet — add it and we’ll start a fresh inventory.</p>
                <Button variant="secondary" size="sm" icon="plus" onClick={() => onPick({ name: q || "New entity", type: t === "all" ? "municipality" : t, state: "—", pop: "new", seal: (q || "NE").slice(0, 2).toUpperCase() })}>Add “{q || "my entity"}”</Button>
              </div>
            )}
            {res.map((e, i) => (
              <div key={e.name} className="row between gap-12" style={{ padding: "13px 20px", borderBottom: i < res.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
                <div className="row gap-12" style={{ minWidth: 0 }}>
                  <span className="entity-seal" style={{ width: 34, height: 34, background: e.existing ? "var(--gold-500)" : "var(--navy-100)", color: e.existing ? "var(--navy-900)" : "var(--navy-700)" }}>{e.seal}</span>
                  <div className="stack" style={{ gap: 1, minWidth: 0 }}>
                    <span className="row gap-8" style={{ fontWeight: 650, fontSize: 14 }}>{e.name}{e.existing && <span className="badge badge-green" style={{ fontSize: 10.5 }}>Active program</span>}</span>
                    <span className="faint t-xs">{TYPE_LABEL[e.type]} · {e.state} · {e.pop}</span>
                  </div>
                </div>
                {e.existing
                  ? <Button variant="secondary" size="sm" iconRight="arrow_right" onClick={() => onPick(e)}>Open program</Button>
                  : <Button variant="gold" size="sm" icon="bolt" onClick={() => onPick(e)}>Free scan</Button>}
              </div>
            ))}
          </div>
        </div>
        <p className="faint t-xs center" style={{ marginTop: 14 }}>Part of a multi-entity team (county + city, or a consultant)? You can add and switch between entities anytime from Settings.</p>
      </div>
    </div>
  );
}

/* ============ Onboarding wizard ============ */
function Onboarding({ onRun, onCancel, selected }) {
  const [step, setStep] = useState(0);
  const [pop, setPop] = useState("50,000+");
  const deadline = pop === "50,000+" ? "April 26, 2027" : "April 26, 2028";
  const entName = (selected && selected.name) || "Metro Nashville–Davidson County";
  const steps = ["Entity profile", "Sources to scan", "Review & start"];
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "grid", placeItems: "center", padding: 32 }}>
      <div style={{ width: "100%", maxWidth: 640 }}>
        <div className="row gap-12" style={{ marginBottom: 22, justifyContent: "center" }}><Logo size={32} /><span style={{ fontSize: 21, fontWeight: 800 }}>Attest</span></div>
        <div className="card" style={{ boxShadow: "var(--shadow-md)" }}>
          <div className="card-hd">
            <div className="row gap-16">
              {steps.map((s, i) => (
                <div key={s} className="row gap-8" style={{ opacity: i <= step ? 1 : .45 }}>
                  <span className="ph-ico" style={i < step ? { background: "var(--green-600)", color: "#fff", borderColor: "var(--green-600)" } : i === step ? { background: "var(--navy-800)", color: "#fff", borderColor: "var(--navy-800)" } : {}}>{i < step ? <Icon name="check" size={13} /> : i + 1}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 650 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card-bd" style={{ minHeight: 290 }}>
            {step === 0 && (
              <div className="fade-up">
                <div className="field"><label>Entity name</label><input className="input" defaultValue={entName} /></div>
                <div className="grid grid-2" style={{ gap: 14 }}>
                  <div className="field"><label>Government type</label><select className="select" defaultValue="city-county"><option value="city">City</option><option value="county">County</option><option value="city-county">Consolidated city-county</option><option value="school">School district</option><option value="special">Special district</option><option value="univ">Public university</option></select></div>
                  <div className="field"><label>State</label><select className="select" defaultValue="TN"><option>TN</option><option>CO</option><option>CA</option><option>TX</option></select></div>
                </div>
                <div className="field"><label>Population tier</label>
                  <div className="row gap-10">
                    {["50,000+", "Under 50,000"].map(p => (
                      <button key={p} className={"chip" + (pop === p ? " on" : "")} style={{ flex: 1, justifyContent: "center", padding: "10px" }} onClick={() => setPop(p)}>{p}</button>
                    ))}
                  </div>
                </div>
                <Callout tone="navy" icon="calendar"><b>Compliance deadline auto-derived: {deadline}.</b> Entities of 50,000+ must conform by April 26, 2027; smaller entities and all special districts by April 26, 2028.</Callout>
              </div>
            )}
            {step === 1 && (
              <div className="fade-up">
                <p className="muted t-sm" style={{ marginBottom: 16 }}>Attest crawls every host you list, including subdomains, board portals and legislative systems.</p>
                <div className="field"><label>Primary website</label><input className="input" defaultValue="https://www.nashville.gov" /></div>
                <div className="field"><label>Known subdomains <span className="faint">(one per line)</span></label><textarea className="textarea" defaultValue={"filetransfer.nashville.gov\nmaps.nashville.gov\nplanning.nashville.gov"} /></div>
                <div className="field"><label>Legistar / board-portal identifier</label><input className="input" defaultValue="nashville.legistar.com" /></div>
              </div>
            )}
            {step === 2 && (
              <div className="fade-up">
                <div className="kv"><span className="k">Entity</span><span className="v">{entName}</span></div>
                <div className="kv"><span className="k">Deadline</span><span className="v">{deadline}</span></div>
                <div className="kv"><span className="k">Hosts queued</span><span className="v">4 (nashville.gov + 3 subdomains)</span></div>
                <div className="kv"><span className="k">Legislative system</span><span className="v">nashville.legistar.com</span></div>
                <Callout tone="gold" icon="shield"><b>This first scan is free.</b> You’ll get a complete inventory and exposure estimate before paying anything. Nothing is changed on your websites — Attest only reads.</Callout>
              </div>
            )}
          </div>
          <div className="modal-ft">
            <Button variant="ghost" onClick={step === 0 ? onCancel : () => setStep(step - 1)}>{step === 0 ? "Cancel" : "Back"}</Button>
            <div className="grow" />
            {step < 2
              ? <Button variant="primary" iconRight="arrow_right" onClick={() => setStep(step + 1)}>Continue</Button>
              : <Button variant="gold" icon="scan" onClick={onRun}>Run the scan</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ Scan progress ============ */
function ScanProgress({ onDone }) {
  const lines = [
    "Resolving hosts… 4 found",
    "Crawling nashville.gov… 1,240 pages",
    "Crawling nashville.legistar.com… 980 records",
    "Discovered 2,313 candidate documents",
    "Classifying document types… 11 categories",
    "Measuring 412 PDFs for page counts…",
    "Scoring accessibility risk…",
    "Flagging exception candidates…",
  ];
  const [i, setI] = useState(0);
  const [pct, setPct] = useState(4);
  useEffect(() => {
    const t = setInterval(() => setI(v => Math.min(lines.length, v + 1)), 620);
    const p = setInterval(() => setPct(v => Math.min(100, v + 3)), 130);
    const done = setTimeout(onDone, 5600);
    return () => { clearInterval(t); clearInterval(p); clearTimeout(done); };
  }, []);
  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-900)", color: "#fff", display: "grid", placeItems: "center", padding: 32, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: .05, backgroundImage: "linear-gradient(var(--navy-200) 1px,transparent 1px),linear-gradient(90deg,var(--navy-200) 1px,transparent 1px)", backgroundSize: "30px 30px" }} />
      <div style={{ width: "100%", maxWidth: 560, position: "relative" }}>
        <div className="row gap-12" style={{ marginBottom: 26 }}>
          <div className="av" style={{ width: 44, height: 44, background: "var(--gold-500)", color: "var(--navy-900)" }}><Icon name="scan" size={22} /></div>
          <div className="stack"><span className="t-label" style={{ color: "var(--gold-400)" }}>Scanning · Metro Nashville</span><span style={{ fontSize: 22, fontWeight: 800 }}>Building your inventory</span></div>
        </div>
        <div className="bar gold" style={{ height: 10, background: "rgba(255,255,255,.12)" }}><i style={{ width: pct + "%" }} /></div>
        <div className="row between" style={{ marginTop: 10, marginBottom: 24 }}><span className="faint" style={{ color: "var(--navy-300)" }}>This usually takes a few minutes for a full crawl</span><span className="t-num" style={{ fontWeight: 700, color: "var(--gold-400)" }}>{pct}%</span></div>
        <div className="card" style={{ background: "rgba(255,255,255,.04)", borderColor: "rgba(255,255,255,.1)", padding: 16, fontFamily: "var(--font-mono)", fontSize: 13 }}>
          {lines.slice(0, i + 1).map((l, k) => (
            <div key={k} className="row gap-8" style={{ padding: "5px 0", alignItems: "flex-start", lineHeight: 1.5, opacity: k === i ? 1 : .55 }}>
              <Icon name={k < i ? "check_circle" : "chevron_right"} size={14} style={{ color: k < i ? "var(--green-500)" : "var(--gold-400)", flexShrink: 0, marginTop: 2 }} />
              <span style={{ color: "var(--navy-100)" }}>{l}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-ghost" style={{ color: "var(--navy-300)", marginTop: 16 }} onClick={onDone}>Skip to results →</button>
      </div>
    </div>
  );
}

/* ============ Exposure reveal (sales artifact + conversion screen) ============ */
function ExposureReveal({ onEnter, onClaim, entity }) {
  const K = window.DATA.KPI, E = window.DATA.ENTITY;
  const ent = entity || E;
  const entName = ent.short || ent.name || E.short;
  const dl = entity ? window.DATA.deadlineFor(entity.pop) : { label: E.deadline, iso: E.deadlineISO };
  const days = daysTo(dl.iso || E.deadlineISO);
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)", padding: "32px 24px 60px" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <div className="row between" style={{ marginBottom: 16 }}>
          <div className="row gap-12"><Logo size={32} /><span style={{ fontSize: 20, fontWeight: 800 }}>Attest</span></div>
          <div className="row gap-10"><Button variant="secondary" icon="download">Export PDF</Button><Button variant="gold" icon="lock" onClick={onClaim || onEnter}>Claim {entName} to keep this</Button></div>
        </div>
        <div className="card" style={{ padding: "10px 16px", marginBottom: 16, background: "var(--navy-50)", borderColor: "var(--navy-100)" }}>
          <FunnelStepper step={2} />
        </div>

        <div className="card fade-up" style={{ overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
          <div style={{ background: "var(--navy-900)", color: "#fff", padding: "34px 40px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, opacity: .06, backgroundImage: "linear-gradient(var(--navy-200) 1px,transparent 1px),linear-gradient(90deg,var(--navy-200) 1px,transparent 1px)", backgroundSize: "30px 30px" }} />
            <div style={{ position: "relative" }}>
              <div className="badge badge-gold" style={{ marginBottom: 14 }}><Icon name="scan" size={13} /> Exposure scan complete</div>
              <h1 style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-.02em", marginBottom: 8 }}>Here’s your situation, {entName}.</h1>
              <p style={{ fontSize: 16, color: "var(--navy-200)", maxWidth: 620 }}>We inventoried every document across your hosts and board portal. Most of these won’t need expensive remediation — here’s what we found, and the path through it.</p>
            </div>
          </div>
          <div className="grid grid-4" style={{ gap: 0, borderBottom: "1px solid var(--border-subtle)" }}>
            {[
              { l: "Documents found", v: K.documents.toLocaleString(), s: "266 web · 565 Legistar" },
              { l: "High-risk", v: K.highRisk, s: "forms, maps, scans", accent: "var(--red-600)" },
              { l: "Open exposure", v: moneyK(K.exposureLow) + "–" + moneyK(K.exposureHigh), s: "at vendor benchmark rates", accent: "var(--navy-800)" },
              { l: "Days to deadline", v: days.toLocaleString(), s: dl.label, accent: "var(--gold-700)" },
            ].map((c, i) => (
              <div key={i} style={{ padding: "22px 24px", borderRight: i < 3 ? "1px solid var(--border-subtle)" : "none" }}>
                <div className="tile-label">{c.l}</div>
                <div className="tile-value" style={{ color: c.accent || "var(--text-primary)", fontSize: 28 }}>{c.v}</div>
                <div className="tile-sub">{c.s}</div>
              </div>
            ))}
          </div>
          <div className="card-bd">
            <div className="row between" style={{ marginBottom: 14 }}><h3 className="t-h3">The good news: most documents don’t need remediation</h3></div>
            <div className="seg-bar" style={{ height: 16, marginBottom: 12 }}>
              <span style={{ width: "26%", background: "var(--green-500)" }} title="Exception candidates" />
              <span style={{ width: "18%", background: "var(--navy-500)" }} title="Convert to HTML" />
              <span style={{ width: "14%", background: "var(--gold-500)" }} title="Archive" />
              <span style={{ width: "28%", background: "var(--red-500)" }} title="Remediate" />
              <span style={{ width: "14%", background: "var(--ink-300)" }} title="Remove + log" />
            </div>
            <div className="row wrap gap-16" style={{ fontSize: 12.5 }}>
              {[["var(--green-500)", "Exception candidates", "~26%"], ["var(--navy-500)", "Convert to HTML", "~18%"], ["var(--gold-500)", "Archive", "~14%"], ["var(--red-500)", "Remediate (vendor/AI)", "~28%"], ["var(--ink-300)", "Remove + request log", "~14%"]].map(([c, l, p]) => (
                <span key={l} className="row gap-6"><span className="dot" style={{ background: c }} /><b>{l}</b> <span className="faint">{p}</span></span>
              ))}
            </div>
            <Callout tone="gold" icon="trend_down" >With bulk rules and HTML conversion, Attest projects your <b>{moneyK(K.exposureHigh)} exposure can fall below {moneyK(52000)}</b> — without paying a vendor to remediate everything. We’ll show you exactly which actions get you there.</Callout>
          </div>

          {/* Plan-gated product tour: rendered, labeled, disabled — never hidden */}
          <div className="card-bd" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--ink-50)" }}>
            <div className="row between wrap gap-12" style={{ marginBottom: 14 }}>
              <div><h3 className="t-h3">Free account keeps this report. Here’s what claiming unlocks.</h3><p className="muted t-sm">Everything below is real and waiting on your data — shown disabled until you claim and choose a plan.</p></div>
              <span className="badge badge-navy"><Icon name="eye" size={13} /> Product tour</span>
            </div>
            <div className="grid grid-3">
              {[
                { i: "sparkle", t: "Triage recommendations", d: "Bulk-first disposition cards with projected $ impact.", plan: "essentials" },
                { i: "gavel", t: "Counsel sign-offs", d: "Named, defensible exception determinations.", plan: "essentials" },
                { i: "radar", t: "Monitoring & re-scans", d: "Monthly deltas, pre-publication gate.", plan: "standard" },
                { i: "users", t: "Departments & owners", d: "Assign accountability across your org.", plan: "standard" },
                { i: "layers", t: "Multi-entity rollup", d: "For consultants and councils of government.", plan: "scale" },
                { i: "doc", t: "Read-only inventory", d: "Browse all documents now — included free.", plan: "free" },
              ].map(f => (
                <div key={f.t} className="card card-bd" style={{ opacity: f.plan === "free" ? 1 : .92 }}>
                  <div className="row between" style={{ marginBottom: 8 }}>
                    <span className="av" style={{ width: 32, height: 32, borderRadius: 8, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name={f.i} size={16} /></span>
                    {f.plan === "free" ? <span className="badge badge-green">Free</span> : <span className="badge badge-neutral"><Icon name="lock" size={11} /> {window.DATA.PLANS.find(p => p.key === f.plan).name}</span>}
                  </div>
                  <div className="t-title" style={{ fontSize: 14.5 }}>{f.t}</div>
                  <p className="muted t-xs" style={{ marginTop: 3 }}>{f.d}</p>
                </div>
              ))}
            </div>
            <div className="row between wrap gap-12" style={{ marginTop: 18 }}>
              <p className="faint t-sm" style={{ maxWidth: 520 }}>This report is yours to keep and present. Attest never gives legal advice — it flags exception candidates for your counsel to determine.</p>
              <Button variant="gold" size="lg" icon="lock" onClick={onClaim || onEnter}>Claim {entName} — free</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SignIn, SignUp, AuthBrand, EntityPicker, Onboarding, ScanProgress, ExposureReveal, daysTo });
