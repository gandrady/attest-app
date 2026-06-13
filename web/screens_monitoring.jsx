/* ATTEST — Monitoring: deltas, re-scan schedule, pre-publication gate, request log */

function Monitoring({ user }) {
  const [tab, setTab] = useState("deltas");
  const K = window.DATA.KPI;
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Phase 5 · Stay compliant" title="Monitoring"
        sub="The recurring-subscription value: scheduled re-scans, delta detection, a pre-publication gate, and the request-access log. The program should feel alive."
        actions={<Button variant="secondary" icon="refresh">Run re-scan now</Button>} />

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <Tile label="Last re-scan" icon="scan" value={K.rescanLast.replace(", 2026", "")} sub="auto · monthly" />
        <Tile label="New since last" icon="plus" value={K.newSinceLast} sub="documents posted" accent="var(--navy-700)" />
        <Tile label="New high-risk" icon="alert" value="5" sub="forms — triage now" accent="var(--red-600)" />
        <Tile label="Gate checks" icon="shield" value="23" sub="this month · 4 blocked" accent="var(--gold-700)" />
      </div>

      <div className="row" style={{ marginBottom: 18 }}>
        <Segmented value={tab} onChange={setTab} options={[{ value: "deltas", label: "Deltas" }, { value: "schedule", label: "Re-scan schedule" }, { value: "gate", label: "Pre-publication gate" }, { value: "requests", label: "Request-access log" }]} />
      </div>

      {tab === "deltas" && (
        <div className="card">
          <div className="card-hd"><div><span className="t-title">Since last month — {K.newSinceLast} new documents</span><div className="faint t-sm">5 are high-risk forms. Triage them before they grow your backlog.</div></div><span className="badge badge-amber"><Icon name="alert" size={13} /> 5 need attention</span></div>
          <div className="tbl-wrap" style={{ border: "none" }}>
            <table className="tbl"><thead><tr><th>Document</th><th>Dept</th><th>Posted</th><th>Risk</th><th>Auto-classified</th><th></th></tr></thead>
              <tbody>{[
                { n: "2026 Permit Renewal Form", d: "Codes & Building", p: "Jun 8", r: "high", t: "Active form" },
                { n: "Council Agenda 2026-06-04", d: "Metro Clerk", p: "Jun 4", r: "low", t: "Minutes / agenda" },
                { n: "Summer Camp Registration", d: "Parks & Recreation", p: "Jun 2", r: "high", t: "Active form" },
                { n: "Q1 Financial Statement", d: "Finance", p: "Jun 1", r: "med", t: "Budget / financial" },
              ].map((x, i) => (
                <tr key={i} onClick={() => {}}><td><div className="docname"><ExtIcon ext="pdf" /><span className="cell-strong" style={{ fontSize: 13 }}>{x.n}</span></div></td><td className="t-sm">{x.d}</td><td className="t-sm t-num faint">{x.p}</td><td><RiskPill tier={x.r} /></td><td><span className="row gap-6 t-sm muted"><Icon name="cpu" size={13} style={{ color: "var(--engine-600)" }} />{x.t}</span></td><td><Button variant="ghost" size="sm" iconRight="chevron_right">Triage</Button></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "schedule" && (
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div className="card card-bd">
            <span className="t-title">Re-scan schedule</span>
            <div className="kv" style={{ marginTop: 12 }}><span className="k">Frequency</span><span className="v">Monthly · 1st at 02:00</span></div>
            <div className="kv"><span className="k">Next run</span><span className="v">Jul 1, 2026</span></div>
            <div className="kv"><span className="k">Delta alerts</span><span className="v row gap-8" style={{ justifyContent: "flex-end" }}>Email digest <Switch checked={true} onChange={() => {}} label="Delta alerts" /></span></div>
            <div className="kv"><span className="k">High-risk alerts</span><span className="v row gap-8" style={{ justifyContent: "flex-end" }}>Immediate <Switch checked={true} onChange={() => {}} label="High-risk alerts" /></span></div>
          </div>
          <Callout tone="navy" icon="radar">Re-scans run automatically and quietly. Everything the system does shows up in the program activity feed, so nothing happens behind your back — and any automation can be turned off in Settings.</Callout>
        </div>
      )}

      {tab === "gate" && (
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div className="card card-bd">
            <span className="t-title">Pre-publication check</span>
            <p className="muted t-sm" style={{ margin: "8px 0 16px" }}>A content author can run this in under a minute before posting anything new.</p>
            <div style={{ border: "2px dashed var(--border-strong)", borderRadius: "var(--r-lg)", padding: 28, textAlign: "center", background: "var(--ink-50)" }}>
              <Icon name="upload" size={28} style={{ color: "var(--text-tertiary)" }} />
              <div style={{ fontWeight: 650, marginTop: 8 }}>Drop a document to analyze</div>
              <div className="faint t-sm">PDF, Word, PowerPoint or Excel</div>
              <Button variant="secondary" size="sm" style={{ marginTop: 12 }}>Choose file</Button>
            </div>
          </div>
          <div className="card card-bd">
            <span className="t-title">Last 4 gate checks</span>
            <div className="stack" style={{ gap: 0, marginTop: 10 }}>
              {[{ n: "FY27 Budget Draft.pdf", s: "blocked", r: "Untagged · is an active form" }, { n: "Press Release.docx", s: "pass", r: "Accessible" }, { n: "Parks Map.pdf", s: "blocked", r: "No alt text on image" }, { n: "Meeting Notice.html", s: "pass", r: "Accessible" }].map((x, i) => (
                <div key={i} className="row gap-10 between" style={{ padding: "11px 0", borderBottom: i < 3 ? "1px solid var(--border-subtle)" : "none" }}>
                  <div className="row gap-10"><Icon name={x.s === "pass" ? "check_circle" : "x_circle"} size={18} style={{ color: x.s === "pass" ? "var(--green-600)" : "var(--red-600)" }} /><div><div style={{ fontSize: 13.5, fontWeight: 600 }}>{x.n}</div><div className="faint t-xs">{x.r}</div></div></div>
                  <span className={"badge " + (x.s === "pass" ? "badge-green" : "badge-red")}>{x.s === "pass" ? "Publish OK" : "Blocked"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div className="card">
          <div className="card-hd"><div><span className="t-title">Request-access log</span><div className="faint t-sm">§ 35.160 effective-communication requests — honored even when an exception applies</div></div><Button variant="secondary" size="sm" icon="plus">Log request</Button></div>
          <div className="tbl-wrap" style={{ border: "none" }}>
            <table className="tbl"><thead><tr><th>Requested</th><th>Requester</th><th>Document</th><th>Channel</th><th>Status</th></tr></thead>
              <tbody>{[
                { ts: "Jun 9", who: "Resident (phone)", doc: "2019 Council Minutes", ch: "Phone", s: "fulfilled" },
                { ts: "Jun 6", who: "M. Alvarez", doc: "Parks Master Plan 2018", ch: "Email", s: "in_progress" },
                { ts: "Jun 2", who: "Anonymous", doc: "Precinct Map", ch: "Web form", s: "fulfilled" },
              ].map((x, i) => (
                <tr key={i} style={{ cursor: "default" }}><td className="t-num faint t-sm">{x.ts}</td><td className="t-sm">{x.who}</td><td className="cell-strong" style={{ fontSize: 13 }}>{x.doc}</td><td className="t-sm muted">{x.ch}</td><td>{x.s === "fulfilled" ? <span className="badge badge-green"><Icon name="check" size={12} /> Fulfilled</span> : <span className="badge badge-amber">In progress</span>}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Monitoring });
