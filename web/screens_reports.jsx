/* ATTEST — Reports: council report, audit trail, exports */

function Reports({ go }) {
  const [tab, setTab] = useState("audit");
  const A = window.DATA.AUDIT, K = window.DATA.KPI, D = window.DATA.DEPTS;
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Govern" title="Reports"
        sub="The audit trail is the product — presented as your evidence, not a log file. Plus council-ready status and exports for counsel."
        actions={<Button variant="secondary" icon="download">Export</Button>} />

      <div className="row" style={{ marginBottom: 18 }}>
        <Segmented value={tab} onChange={setTab} options={[{ value: "audit", label: "Audit trail" }, { value: "council", label: "Council report" }, { value: "exports", label: "Exports" }]} />
      </div>

      {tab === "audit" && (
        <div className="card">
          <div className="card-hd"><div><span className="t-title">Audit trail</span><div className="faint t-sm">Every action, attributed — machine proposals and human decisions, linked</div></div>
            <div className="row gap-8"><span className="badge badge-engine"><Icon name="cpu" size={13} /> Agent</span><span className="badge badge-gold"><Icon name="user" size={13} /> Human</span></div></div>
          <div className="card-bd" style={{ padding: 0 }}>
            {A.map((e, i) => (
              <div key={i} className="row gap-12" style={{ padding: "13px 20px", borderBottom: i < A.length - 1 ? "1px solid var(--border-subtle)" : "none", alignItems: "flex-start", background: e.actorType === "agent" ? "var(--engine-50)" : "transparent" }}>
                <span className="av av-sm" style={{ marginTop: 1, background: e.actorType === "agent" ? "var(--engine-100)" : "var(--gold-100)", color: e.actorType === "agent" ? "var(--engine-700)" : "var(--gold-700)" }}><Icon name={e.actorType === "agent" ? "cpu" : "user"} size={13} /></span>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row gap-8 wrap" style={{ marginBottom: 2 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700 }}>{e.action}</span>
                    {e.actorType === "agent" ? <span className="badge badge-engine">machine-proposed</span> : <span className="badge badge-gold">human-decided</span>}
                  </div>
                  <div className="t-sm muted">{e.detail}</div>
                  <div className="faint t-xs" style={{ marginTop: 3 }}><span className="mono">{e.ts}</span> · {e.actor}{e.role ? " (" + e.role + ")" : ""}{e.doc ? " · " + e.doc : ""}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "council" && (
        <div className="card" style={{ overflow: "hidden", maxWidth: 880 }}>
          <div style={{ background: "var(--navy-900)", color: "#fff", padding: "26px 32px" }}>
            <div className="row between"><div className="row gap-12"><span className="entity-seal" style={{ width: 34, height: 34 }}>MN</span><div><div style={{ fontWeight: 800, fontSize: 18 }}>Metro Nashville–Davidson County</div><div className="brand-sub" style={{ color: "var(--navy-300)" }}>ADA Title II · Q2 2026 program status</div></div></div><Logo size={30} /></div>
          </div>
          <div className="card-bd">
            <div className="grid grid-4" style={{ marginBottom: 20 }}>
              {[["Triaged", "38%"], ["Exposure burned", moneyK(K.burnedExposure)], ["High-risk left", K.highRisk], ["Days to deadline", daysTo(window.DATA.ENTITY.deadlineISO)]].map(([l, v]) => (
                <div key={l} className="stack" style={{ gap: 3 }}><span className="faint t-xs">{l}</span><span className="t-h2 t-num">{v}</span></div>
              ))}
            </div>
            <h4 className="t-title" style={{ marginBottom: 10 }}>Exposure burn-down</h4>
            <BurndownChart />
            <h4 className="t-title" style={{ margin: "20px 0 10px" }}>Maturity by department</h4>
            <div className="grid grid-2" style={{ gap: "8px 24px" }}>
              {D.slice(0, 6).map(d => (
                <div key={d.name} className="row gap-10"><span style={{ width: 130, fontSize: 13, fontWeight: 600 }}>{d.name}</span><ProgressBar value={d.progress} tone={d.progress >= 60 ? "green" : d.progress === 0 ? "" : "gold"} thin /><span className="faint t-xs t-num" style={{ width: 34, textAlign: "right" }}>{d.progress}%</span></div>
              ))}
            </div>
            <Callout tone="gold" icon="shield"><b>Defensible posture.</b> 47 determinations signed by counsel; full evidence trail retained. Attest records — it does not advise.</Callout>
          </div>
        </div>
      )}

      {tab === "exports" && (
        <div className="grid grid-3">
          {[
            { i: "doc", t: "Exposure scan report", d: "Presentation-quality PDF — the free-scan sales artifact.", b: "Export PDF" },
            { i: "bar", t: "Council status report", d: "Burn-down, % triaged, who signed what, maturity by department.", b: "Export PDF" },
            { i: "package", t: "Vendor remediation packet", d: "Page counts, complexity tiers, benchmark cost — CSV.", b: "Export CSV" },
            { i: "table", t: "Full inventory", d: "All 831 documents with disposition, owner and risk — CSV.", b: "Export CSV" },
            { i: "shield", t: "Audit export for counsel", d: "Complete chronological evidence trail with attribution.", b: "Export CSV" },
            { i: "scale", t: "Cost estimate", d: "Open exposure by tier, vendor vs AI-native rates.", b: "Export PDF" },
          ].map(x => (
            <div key={x.t} className="card card-bd stack" style={{ gap: 10 }}>
              <span className="av" style={{ width: 38, height: 38, borderRadius: 9, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name={x.i} size={19} /></span>
              <div><div className="t-title">{x.t}</div><p className="muted t-sm" style={{ marginTop: 3 }}>{x.d}</p></div>
              <Button variant="secondary" size="sm" icon="download" style={{ width: "fit-content", marginTop: "auto" }}>{x.b}</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Reports });
