/* ATTEST — live auth: real API-backed SignIn/SignUp overriding the demo versions.
   Loaded after screens_auth.jsx; app.jsx resolves window.SignIn/window.SignUp at render. */

const API = {
  async req(path, opts = {}) {
    const res = await fetch(path, {
      method: opts.method || "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch (_) { /* empty body */ }
    if (!res.ok) {
      const msg = (data && data.errors && data.errors.join(" ")) || `Request failed (${res.status}).`;
      const err = new Error(msg); err.status = res.status; err.errors = (data && data.errors) || [msg];
      throw err;
    }
    return data;
  },
  me() { return this.req("/api/auth/me").catch((e) => (e.status === 401 ? { authenticated: false } : Promise.reject(e))); },
  login(email, password) { return this.req("/api/auth/login", { method: "POST", body: { email, password } }); },
  signup(payload) { return this.req("/api/auth/signup", { method: "POST", body: payload }); },
  logout() { return this.req("/api/auth/logout", { method: "POST" }); },
};

function ErrorList({ errors }) {
  if (!errors || !errors.length) return null;
  return (
    <div className="callout callout-red" role="alert" style={{ marginBottom: 14 }}>
      <Icon name="alert" size={17} />
      <div className="stack" style={{ gap: 2 }}>{errors.map((e, i) => <span key={i} className="t-sm">{e}</span>)}</div>
    </div>
  );
}

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];
const GOV_TYPES = [
  ["municipality", "City / town / village"],
  ["county", "County"],
  ["consolidated", "Consolidated city-county"],
  ["township", "Township"],
  ["school_district", "School district"],
  ["special_district", "Special district"],
  ["university", "Public college / university"],
  ["state_agency", "State agency"],
];

/* ---------- Live Sign in ---------- */
function SignInLive({ onSignIn, onSignUp, onReset, onInvite }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    if (e) e.preventDefault();
    setBusy(true); setErrors(null);
    try { await API.login(email, password); onSignIn(); }
    catch (err) { setErrors(err.errors); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <AuthBrand />
      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)" }}>
        <form style={{ width: "100%", maxWidth: 380 }} onSubmit={submit}>
          <h2 className="t-h2" style={{ marginBottom: 6 }}>Sign in</h2>
          <p className="muted" style={{ marginBottom: 20 }}>Welcome back to your program.</p>
          <ErrorList errors={errors} />
          <div className="field"><label htmlFor="si-email">Work email</label>
            <input id="si-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourgov.gov" />
          </div>
          <div className="field">
            <div className="row between"><label htmlFor="si-pass">Password</label><a href="#" onClick={(e) => { e.preventDefault(); onReset && onReset(); }} className="t-xs" style={{ fontWeight: 600 }}>Forgot?</a></div>
            <input id="si-pass" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button variant="primary" size="lg" className="btn-block" disabled={busy} style={{ marginTop: 6 }}>{busy ? "Signing in…" : "Sign in"}</Button>
          <div className="row gap-12" style={{ margin: "18px 0" }}><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /><span className="faint t-xs">OR</span><div className="grow" style={{ height: 1, background: "var(--border-default)" }} /></div>
          <Button type="button" variant="secondary" size="lg" className="btn-block" icon="building" disabled title="SSO ships with the Standard plan">Government SSO (coming soon)</Button>
          <p className="center t-sm muted" style={{ marginTop: 18 }}>New to Attest? <a href="#" onClick={(e) => { e.preventDefault(); onSignUp(); }} style={{ fontWeight: 650 }}>Create an account</a></p>
          <p className="center t-xs faint" style={{ marginTop: 6 }}>Invited by a colleague? <a href="#" onClick={(e) => { e.preventDefault(); onInvite && onInvite(); }} style={{ fontWeight: 600 }}>Accept your invite</a></p>
        </form>
      </div>
    </div>
  );
}

/* ---------- Live Sign up (account + entity in one accountable step) ---------- */
function SignUpLive({ onAccount, onBack }) {
  const [f, setF] = useState({ fullName: "", title: "", email: "", password: "", confirm: "", entityName: "", type: "municipality", state: "TN", tier: "50k_plus" });
  const [errors, setErrors] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target ? e.target.value : e });

  // Registry typeahead state
  const [picked, setPicked] = useState(null);   // a claimed-from-registry entity, or null
  const [manual, setManual] = useState(false);  // escape hatch: type entity by hand
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (picked || manual) return;
    const term = q.trim();
    if (term.length < 2) { setResults([]); return; }
    let live = true;
    setSearching(true);
    const t = setTimeout(() => {
      fetch(`/api/registry/search?q=${encodeURIComponent(term)}`, { credentials: "same-origin" })
        .then((r) => r.json())
        .then((d) => { if (live) setResults(d.results || []); })
        .catch(() => { if (live) setResults([]); })
        .finally(() => { if (live) setSearching(false); });
    }, 220);
    return () => { live = false; clearTimeout(t); };
  }, [q, picked, manual]);

  const tier = picked ? picked.tier : f.tier;
  const deadline = tier === "50k_plus" ? "April 26, 2027" : tier === "under_50k" ? "April 26, 2028" : "set after we confirm population";

  const submit = async (e) => {
    if (e) e.preventDefault();
    const local = [];
    if (f.password !== f.confirm) local.push("Passwords don't match.");
    if (!picked && !manual) local.push("Find your entity in the registry, or add it manually.");
    if (local.length) { setErrors(local); return; }
    setBusy(true); setErrors(null);
    try {
      const payload = { fullName: f.fullName, title: f.title, email: f.email, password: f.password };
      if (picked) payload.registryId = picked.id;
      else payload.entity = { name: f.entityName, type: f.type, state: f.state, tier: f.tier };
      await API.signup(payload);
      onAccount();
    } catch (err) { setErrors(err.errors); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <AuthBrand />
      <div style={{ display: "grid", placeItems: "center", padding: 40, background: "var(--canvas)", overflow: "auto" }}>
        <form style={{ width: "100%", maxWidth: 440 }} onSubmit={submit}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 12, paddingLeft: 0 }}><Icon name="chevron_left" size={16} /> Back to sign in</button>
          <h2 className="t-h2" style={{ marginBottom: 6 }}>Create your account</h2>
          <p className="muted" style={{ marginBottom: 20 }}>Free to start — no card required. Your workspace is created for the public entity you serve.</p>
          <ErrorList errors={errors} />

          <div className="t-label" style={{ marginBottom: 8 }}>About you</div>
          <div className="grid grid-2" style={{ gap: 14 }}>
            <div className="field"><label htmlFor="su-name">Full name</label><input id="su-name" className="input" autoComplete="name" value={f.fullName} onChange={set("fullName")} placeholder="Dana Whitfield" /></div>
            <div className="field"><label htmlFor="su-title">Title <span className="faint">(optional)</span></label><input id="su-title" className="input" value={f.title} onChange={set("title")} placeholder="Town Clerk" /></div>
          </div>
          <div className="field"><label htmlFor="su-email">Work email</label><input id="su-email" className="input" type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@yourgov.gov" /><span className="hint">Use your government email so we can verify your entity later.</span></div>
          <div className="grid grid-2" style={{ gap: 14 }}>
            <div className="field"><label htmlFor="su-pass">Password</label><input id="su-pass" className="input" type="password" autoComplete="new-password" value={f.password} onChange={set("password")} /><span className="hint">At least 10 characters.</span></div>
            <div className="field"><label htmlFor="su-conf">Confirm</label><input id="su-conf" className="input" type="password" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} /></div>
          </div>

          <div className="t-label" style={{ margin: "14px 0 8px" }}>Your public entity</div>

          {/* Picked-from-registry chip */}
          {picked && (
            <div className="card" style={{ padding: 14, marginBottom: 12, borderColor: "var(--gold-300)", background: "var(--gold-50)" }}>
              <div className="row between">
                <div className="row gap-10" style={{ minWidth: 0 }}>
                  <span className="entity-seal" style={{ width: 32, height: 32, background: "var(--navy-100)", color: "var(--navy-700)" }}>{(picked.short || picked.name).slice(0, 2).toUpperCase()}</span>
                  <div className="stack" style={{ gap: 1, minWidth: 0 }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{picked.name}</span>
                    <span className="faint t-xs">{picked.typeLabel} · {picked.state}{picked.population ? " · pop. " + picked.population.toLocaleString() : ""}</span>
                  </div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setPicked(null); setQ(""); }}>Change</button>
              </div>
            </div>
          )}

          {/* Registry typeahead */}
          {!picked && !manual && (
            <div className="field">
              <label htmlFor="su-reg">Find your entity</label>
              <div className="searchbox"><Icon name="search" size={16} /><input id="su-reg" autoComplete="off" placeholder="Start typing your city, county, district…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
              {q.trim().length >= 2 && (
                <div className="card" style={{ marginTop: 8, maxHeight: 220, overflow: "auto", padding: 0 }}>
                  {searching && <div className="card-bd t-sm muted">Searching the registry…</div>}
                  {!searching && results.length === 0 && (
                    <div className="card-bd">
                      <div className="t-sm" style={{ fontWeight: 600 }}>No match for "{q}"</div>
                      <p className="muted t-xs" style={{ margin: "4px 0 10px" }}>Your entity may not be in the registry yet.</p>
                      <Button type="button" variant="secondary" size="sm" icon="plus" onClick={() => { setManual(true); setF({ ...f, entityName: q }); }}>Add it manually</Button>
                    </div>
                  )}
                  {!searching && results.map((r, i) => (
                    <button type="button" key={r.id} className="row between gap-10" style={{ width: "100%", textAlign: "left", padding: "11px 14px", background: "none", border: "none", borderBottom: i < results.length - 1 ? "1px solid var(--border-subtle)" : "none", cursor: r.claimStatus === "claimed" ? "not-allowed" : "pointer", opacity: r.claimStatus === "claimed" ? 0.55 : 1 }}
                      disabled={r.claimStatus === "claimed"}
                      onClick={() => { setPicked(r); setResults([]); }}>
                      <span className="stack" style={{ gap: 1, minWidth: 0 }}>
                        <span style={{ fontWeight: 600, fontSize: 13.5 }}>{r.name}</span>
                        <span className="faint t-xs">{r.typeLabel} · {r.state}{r.population ? " · pop. " + r.population.toLocaleString() : ""}</span>
                      </span>
                      {r.claimStatus === "claimed"
                        ? <span className="badge" style={{ fontSize: 10.5 }}>Already claimed</span>
                        : <Icon name="arrow_right" size={16} style={{ color: "var(--text-tertiary)" }} />}
                    </button>
                  ))}
                </div>
              )}
              <span className="hint">Search 90,800+ US governments. Can't find yours? <a href="#" onClick={(e) => { e.preventDefault(); setManual(true); }} style={{ fontWeight: 600 }}>Add it manually</a></span>
            </div>
          )}

          {/* Manual entry (escape hatch) */}
          {!picked && manual && (
            <React.Fragment>
              <div className="row between" style={{ marginBottom: 6 }}>
                <span className="t-sm muted">Adding a new entity</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setManual(false); setResults([]); }}>Search registry instead</button>
              </div>
              <div className="field"><label htmlFor="su-entity">Entity name</label><input id="su-entity" className="input" value={f.entityName} onChange={set("entityName")} placeholder="Town of Tinyville" /></div>
              <div className="grid grid-2" style={{ gap: 14 }}>
                <div className="field"><label htmlFor="su-type">Government type</label>
                  <select id="su-type" className="select" value={f.type} onChange={set("type")}>{GOV_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                </div>
                <div className="field"><label htmlFor="su-state">State</label>
                  <select id="su-state" className="select" value={f.state} onChange={set("state")}>{US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                </div>
              </div>
              <div className="field"><label>Population tier</label>
                <Segmented value={f.tier} onChange={(v) => setF({ ...f, tier: v })} options={[{ value: "50k_plus", label: "50,000+" }, { value: "under_50k", label: "Under 50,000" }]} />
              </div>
            </React.Fragment>
          )}

          <div className="callout callout-navy" style={{ marginBottom: 16 }}>
            <Icon name="calendar" size={17} />
            <div className="t-sm"><b>Compliance deadline: {deadline}.</b> Entities of 50,000+ must conform by April 26, 2027; smaller entities and all special districts by April 26, 2028.</div>
          </div>

          <label className="row gap-8" style={{ margin: "0 0 16px", alignItems: "flex-start" }}><input type="checkbox" className="checkbox" required style={{ marginTop: 2 }} /><span className="t-xs muted">I understand Attest records determinations and never provides legal advice.</span></label>
          <Button variant="primary" size="lg" className="btn-block" iconRight="arrow_right" disabled={busy}>{busy ? "Creating your workspace…" : "Create account"}</Button>
        </form>
      </div>
    </div>
  );
}

Object.assign(window, { API, SignIn: SignInLive, SignUp: SignUpLive });
