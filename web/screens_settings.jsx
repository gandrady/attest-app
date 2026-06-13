/* ATTEST — Settings: users & roles, departments & owners, automation & agents */

const SETTINGS_USERS = [
  { name: "Dana Whitfield", email: "dwhitfield@nashville.gov", role: "ADA / Title II Coordinator", color: "#2B5279", status: "active" },
  { name: "Marcus Reyes", email: "mreyes@nashville.gov", role: "Counsel", color: "#7E6320", status: "active" },
  { name: "Priya Nadeau", email: "pnadeau@nashville.gov", role: "Web Manager", color: "#085D3A", status: "active" },
  { name: "Sam Okafor", email: "sokafor@nashville.gov", role: "Department owner", color: "#912018", status: "active" },
  { name: "Lena Cho", email: "lcho@nashville.gov", role: "Department owner", color: "#515B68", status: "invited" },
  { name: "Council Office", email: "council@nashville.gov", role: "Viewer", color: "#667085", status: "active" },
];

const AGENTS = [
  { name: "Triage agents", v: "v2.3", d: "Classification, date extraction, exception analysis, recommendation cards.", on: true, conf: "Medium", role: "Powers the guided experience" },
  { name: "Conversion agent", v: "v1", d: "Produces semantic HTML from text-heavy documents for human review.", on: true, conf: "High", role: "Queued for conversion review" },
  { name: "Verification agent", v: "v1", d: "Checks tags, reading order, alt text, form labels on remediated files.", on: true, conf: "High", role: "Powers the verified step" },
  { name: "Remediation agents", v: "beta", d: "Automated tagging/alt-text for simple documents — always verified + sampled.", on: false, conf: "High", role: "Simple-tier only · off by default" },
];

function Settings({ user, mode, onMode }) {
  const [tab, setTab] = useState("users");
  const D = window.DATA.DEPTS;
  const [agents, setAgents] = useState(AGENTS.map(a => a.on));
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Settings" title="Settings"
        sub="Entity profile, accounts and roles, departments and owners, rate cards, and the automation that runs your program." />

      <div className="row" style={{ marginBottom: 18 }}>
        <Segmented value={tab} onChange={setTab} options={[{ value: "users", label: "Users & roles" }, { value: "depts", label: "Departments" }, { value: "automation", label: "Automation & agents" }, { value: "entity", label: "Entity & rates" }]} />
      </div>

      {tab === "users" && (
        <div className="card">
          <div className="card-hd"><span className="t-title">{SETTINGS_USERS.length} accounts</span><Button variant="primary" size="sm" icon="plus">Invite user</Button></div>
          <div className="tbl-wrap" style={{ border: "none" }}>
            <table className="tbl"><thead><tr><th>Person</th><th>Role</th><th>Permissions</th><th>Status</th><th></th></tr></thead>
              <tbody>{SETTINGS_USERS.map((u, i) => (
                <tr key={i} style={{ cursor: "default" }}>
                  <td><div className="row gap-10"><Avatar name={u.name} color={u.color} size="md" /><div className="cell-2"><span className="cell-strong">{u.name}</span><span className="faint t-xs">{u.email}</span></div></div></td>
                  <td><select className="select" defaultValue={u.role} style={{ width: "auto", padding: "6px 30px 6px 10px", fontSize: 13 }}><option>{u.role}</option><option>ADA / Title II Coordinator</option><option>Counsel</option><option>Web Manager</option><option>Department owner</option><option>Viewer</option></select></td>
                  <td className="t-sm muted">{u.role === "Counsel" || u.role.includes("Coordinator") ? "Can sign exception rules" : u.role === "Viewer" ? "Read-only" : "Scoped to department"}</td>
                  <td>{u.status === "active" ? <span className="badge badge-green"><span className="dot" style={{ background: "var(--green-500)" }} /> Active</span> : <span className="badge badge-amber"><Icon name="mail" size={12} /> Invited</span>}</td>
                  <td><button className="icon-btn"><Icon name="dots" size={17} /></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="card-bd"><Callout tone="navy" icon="lock"><b>Role gates are real.</b> Only Counsel and the ADA Coordinator can sign exception rules — enforced server-side and shown in the UI. SSO is supported for government IT.</Callout></div>
        </div>
      )}

      {tab === "depts" && (
        <div className="card">
          <div className="card-hd"><div><span className="t-title">{D.length} departments</span><div className="faint t-sm">{D.filter(d => !d.owner).length} unassigned — a visible gap on your program dashboard</div></div><Button variant="secondary" size="sm" icon="plus">Add department</Button></div>
          <div className="tbl-wrap" style={{ border: "none" }}>
            <table className="tbl"><thead><tr><th>Department</th><th>Source</th><th>Documents</th><th>Owner</th><th>Progress</th><th></th></tr></thead>
              <tbody>{D.map((d, i) => (
                <tr key={i} style={{ cursor: "default" }}>
                  <td className="cell-strong">{d.name}</td>
                  <td><span className="badge badge-neutral">{d.source}</span></td>
                  <td className="t-num">{d.docs}</td>
                  <td>{d.owner ? <span className="row gap-8"><Avatar name={d.owner} size="sm" /><div className="cell-2"><span style={{ fontSize: 13, fontWeight: 600 }}>{d.owner}</span><span className="faint t-xs">{d.email}</span></div></span> : <Button variant="gold" size="sm" icon="plus">Assign owner</Button>}</td>
                  <td style={{ width: 120 }}><ProgressBar value={d.progress} tone={d.progress >= 60 ? "green" : d.progress === 0 ? "" : "gold"} thin /></td>
                  <td><button className="icon-btn"><Icon name="dots" size={17} /></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "automation" && (
        <div className="stack gap-16">
          <Callout tone="engine" icon="cpu"><b>Agents propose; named humans dispose.</b> Every agent output is a proposal with visible reasoning and confidence — it becomes effective only through a recorded human action. You can turn any agent off.</Callout>
          {AGENTS.map((a, i) => (
            <div key={a.name} className="card card-bd">
              <div className="row between gap-12">
                <div className="row gap-12" style={{ alignItems: "flex-start" }}>
                  <span className="av" style={{ width: 38, height: 38, borderRadius: 9, background: agents[i] ? "var(--engine-50)" : "var(--ink-100)", color: agents[i] ? "var(--engine-700)" : "var(--ink-400)" }}><Icon name="cpu" size={19} /></span>
                  <div><div className="row gap-8"><span className="t-title">{a.name}</span><span className="badge badge-neutral mono">{a.v}</span></div><p className="muted t-sm" style={{ marginTop: 3, maxWidth: 560 }}>{a.d}</p>
                    <div className="row gap-16" style={{ marginTop: 8 }}><span className="faint t-xs">{a.role}</span></div></div>
                </div>
                <div className="stack" style={{ alignItems: "flex-end", gap: 8 }}>
                  <Switch checked={agents[i]} onChange={v => setAgents(s => s.map((x, j) => j === i ? v : x))} label={"Enable " + a.name} />
                  <span className="faint t-xs">{agents[i] ? "Enabled" : "Off"}</span>
                </div>
              </div>
              {agents[i] && (
                <div className="row gap-24 wrap" style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border-subtle)" }}>
                  <div className="row gap-10"><span className="faint t-sm">Auto-route threshold</span><Segmented value={a.conf} onChange={() => {}} options={[{ value: "High", label: "High only" }, { value: "Medium", label: "Med+" }]} /></div>
                  <div className="row gap-10"><span className="faint t-sm">QA sampling</span><Segmented value="10" onChange={() => {}} options={[{ value: "10", label: "1 in 10" }, { value: "5", label: "1 in 5" }]} /></div>
                  <Button variant="ghost" size="sm" icon="power" style={{ marginLeft: "auto", color: "var(--red-600)" }}>Kill switch</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "entity" && (
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div className="card card-bd">
            <span className="t-title">Workspace mode</span>
            <p className="muted t-sm" style={{ margin: "6px 0 12px" }}>Solo collapses all queues into one to-do list; team mode uses role-based routing. Signatures stay accountable either way.</p>
            <div className="segmented" role="group" aria-label="Workspace mode">
              <button className={mode !== "solo" ? "on" : ""} onClick={() => onMode && onMode("team")}>Team mode</button>
              <button className={mode === "solo" ? "on" : ""} onClick={() => onMode && onMode("solo")}>Solo mode</button>
            </div>
            <Callout tone="navy" icon="shield" >{mode === "solo" ? "Solo: one operator, unified queue, capacity-annotated signatures." : "Team: Coordinator, Counsel, Web and Owners with sign-off routing."}</Callout>
          </div>
          <div className="card card-bd">
            <span className="t-title">Entity profile</span>
            <div className="field" style={{ marginTop: 14 }}><label>Entity name</label><input className="input" defaultValue="Metro Nashville–Davidson County" /></div>
            <div className="grid grid-2" style={{ gap: 14 }}>
              <div className="field"><label>Population tier</label><select className="select" defaultValue="50k"><option value="50k">50,000+</option><option value="u50k">Under 50,000</option></select></div>
              <div className="field"><label>Deadline</label><input className="input" defaultValue="April 26, 2027" disabled /></div>
            </div>
            <div className="field"><label>State context</label><select className="select" defaultValue="TN"><option>TN</option><option>CO</option></select><span className="hint">Drives state-law context (e.g., Colorado HB21-1110).</span></div>
          </div>
          <div className="card card-bd">
            <span className="t-title">Rate card</span>
            <p className="muted t-sm" style={{ margin: "6px 0 12px" }}>Benchmark rates drive cost estimates. Configurable per entity.</p>
            <div className="t-label" style={{ marginBottom: 6 }}>Vendor benchmark</div>
            {window.DATA.RATES.vendor.map(r => (<div key={r.tier} className="kv"><span className="k">{r.tier}</span><span className="v t-num">{money(r.rate, { cents: true })}/pg</span></div>))}
            <div className="t-label" style={{ margin: "14px 0 6px" }}>AI-native</div>
            {window.DATA.RATES.ai.map(r => (<div key={r.tier} className="kv"><span className="k">{r.tier}</span><span className="v t-num">{money(r.rate, { cents: true })}/pg</span></div>))}
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Settings });
