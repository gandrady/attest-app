/* ATTEST — Multi-entity rollup (Scale) + internal staff admin console */

function statusMeta(s) {
  return { ahead: ["Ahead", "green"], on_track: ["On track", "green"], behind: ["Behind", "amber"], at_risk: ["At risk", "red"] }[s] || ["—", "neutral"];
}

function Rollup({ onOpenEntity }) {
  const R = window.DATA.ROLLUP;
  const totalDocs = R.reduce((s, e) => s + e.docs, 0);
  const totalExp = R.reduce((s, e) => s + e.exposure, 0);
  const avgTriaged = Math.round(R.reduce((s, e) => s + e.triaged, 0) / R.length);
  const atRisk = R.filter(e => e.status === "at_risk" || e.status === "behind").length;
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Scale · Multi-entity" title="Portfolio rollup"
        sub="For consultants, councils of government and municipal leagues serving many entities. Truthful cross-entity status — and two clicks to drop into any one workspace."
        actions={<React.Fragment><Button variant="secondary" icon="mail">Bulk invite</Button><Button variant="primary" icon="plus">Add entity</Button></React.Fragment>} />

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <Tile label="Entities" icon="building" value={R.length} sub="in your portfolio" />
        <Tile label="Documents" icon="layers" value={totalDocs.toLocaleString()} sub="across all entities" />
        <Tile label="Avg triaged" icon="check_circle" value={avgTriaged + "%"} sub="weighted by entity" accent="var(--navy-700)" />
        <Tile label="Need attention" icon="alert" value={atRisk} sub="behind or at risk" accent="var(--red-600)" />
      </div>

      <div className="card">
        <div className="card-hd"><span className="t-title">All entities</span><span className="faint t-sm">Data is partitioned — opening a workspace switches your full context</span></div>
        <div className="tbl-wrap" style={{ border: "none" }}>
          <table className="tbl">
            <thead><tr><th>Entity</th><th>Type</th><th>Docs</th><th>Triaged</th><th>Open exposure</th><th>Deadline</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {R.map(e => {
                const [lbl, tone] = statusMeta(e.status);
                return (
                  <tr key={e.id} onClick={() => onOpenEntity(e)}>
                    <td><div className="row gap-10"><span className="entity-seal" style={{ width: 30, height: 30, background: "var(--navy-100)", color: "var(--navy-700)", fontSize: 11 }}>{e.seal}</span><span className="cell-strong" style={{ fontSize: 13.5 }}>{e.name}</span></div></td>
                    <td className="t-sm muted">{window.DATA.TYPE_META[e.type].label}</td>
                    <td className="t-num">{e.docs}</td>
                    <td style={{ width: 150 }}><div className="row gap-8"><ProgressBar value={e.triaged} tone={e.triaged >= 60 ? "green" : e.triaged < 25 ? "" : "gold"} thin /><span className="faint t-xs t-num" style={{ width: 30 }}>{e.triaged}%</span></div></td>
                    <td className="t-num">{moneyK(e.exposure * 1000)}</td>
                    <td className="t-sm t-num faint">{e.deadline}</td>
                    <td><span className={"badge badge-" + tone}>{lbl}</span></td>
                    <td><Button variant="ghost" size="sm" iconRight="arrow_right">Open</Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Callout tone="navy" icon="shield"><b>Strict data partition.</b> Two claimed workspaces can never see each other’s data. This rollup exists only because you hold a verified membership in each entity shown.</Callout>
    </div>
  );
}

/* ============ Internal admin console (staff-facing) ============ */
function AdminConsole({ onExit }) {
  const [tab, setTab] = useState("claims");
  const [claims, setClaims] = useState(window.DATA.ADMIN_CLAIMS);
  const [toast, setToast] = useState(null);
  const resolve = (c, ok) => { setClaims(list => list.filter(x => x.id !== c.id)); setToast((ok ? "Approved" : "Rejected") + " · " + c.entity); setTimeout(() => setToast(null), 2400); };
  return (
    <div style={{ minHeight: "100vh", background: "var(--canvas)" }}>
      <header className="topbar" style={{ background: "var(--ink-900)", borderColor: "transparent", color: "#fff" }}>
        <div className="row gap-10"><div className="av" style={{ width: 28, height: 28, borderRadius: 7, background: "var(--gold-500)", color: "var(--navy-900)" }}><Icon name="shield" size={16} /></div><span style={{ fontWeight: 700 }}>Attest Staff Console</span><span className="badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff" }}>Internal</span></div>
        <div className="grow" />
        <span className="t-sm" style={{ color: "var(--navy-200)" }}>signed in as ops@attest.gov</span>
        <Button variant="secondary" size="sm" icon="external" onClick={onExit}>Exit to app</Button>
      </header>
      <div className="page page-wide">
        <PageHead eyebrow="Operations" title="Staff console" sub="Minimal but real — manual claim verification, registry corrections, tenant oversight and scan-job monitoring. Impersonation is consented and audited." />
        <div className="row" style={{ marginBottom: 18 }}>
          <Segmented value={tab} onChange={setTab} options={[{ value: "claims", label: "Claim review" }, { value: "tenants", label: "Tenants" }, { value: "scans", label: "Scan jobs" }, { value: "registry", label: "Registry" }]} />
        </div>

        {tab === "claims" && (
          <div className="card">
            <div className="card-hd"><span className="t-title">Verification queue · {claims.length}</span><span className="faint t-sm">Rung-3 manual reviews + escalations</span></div>
            <div className="tbl-wrap" style={{ border: "none" }}>
              <table className="tbl"><thead><tr><th>Entity</th><th>Requester</th><th>Rung</th><th>Evidence</th><th>Requested</th><th></th></tr></thead>
                <tbody>{claims.map(c => (
                  <tr key={c.id} style={{ cursor: "default" }}>
                    <td><div className="cell-2"><span className="cell-strong">{c.entity}</span><span className="faint t-xs">{c.state}</span></div></td>
                    <td className="t-sm mono">{c.email}</td>
                    <td>{c.rung === "domain" ? <span className="badge badge-green">Domain (auto)</span> : c.rung === "inbox" ? <span className="badge badge-navy">Inbox proof</span> : <span className="badge badge-amber">Manual</span>}</td>
                    <td className="t-sm muted" style={{ maxWidth: 260 }}>{c.evidence}</td>
                    <td className="t-sm faint">{c.requested}</td>
                    <td><div className="row gap-6"><Button variant="ghost" size="sm" onClick={() => resolve(c, false)}>Reject</Button><Button variant="success" size="sm" icon="check" onClick={() => resolve(c, true)}>Approve</Button></div></td>
                  </tr>
                ))}{claims.length === 0 && <tr><td colSpan={6}><div className="center muted" style={{ padding: 24 }}>Queue cleared.</div></td></tr>}</tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "tenants" && (
          <div className="card">
            <div className="card-hd"><span className="t-title">Tenants · {window.DATA.ADMIN_TENANTS.length}</span><div className="searchbox" style={{ minWidth: 220 }}><Icon name="search" size={15} /><input placeholder="Search tenants…" aria-label="Search tenants" /></div></div>
            <div className="tbl-wrap" style={{ border: "none" }}>
              <table className="tbl"><thead><tr><th>Entity</th><th>Plan</th><th>Users</th><th>Docs</th><th>Mode</th><th>Status</th><th></th></tr></thead>
                <tbody>{window.DATA.ADMIN_TENANTS.map((t, i) => (
                  <tr key={i} style={{ cursor: "default" }}>
                    <td className="cell-strong">{t.entity}</td>
                    <td><span className="badge badge-navy">{t.plan}</span></td>
                    <td className="t-num">{t.users}</td>
                    <td className="t-num">{t.docs}</td>
                    <td className="t-sm">{t.mode}</td>
                    <td><StatusPill status={t.status} /></td>
                    <td><Button variant="ghost" size="sm" icon="eye">Impersonate</Button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <div className="card-bd"><Callout tone="amber" icon="eye"><b>Impersonation is consented and audited.</b> Entering a tenant as staff shows a persistent banner to the customer and writes an entry to their audit trail.</Callout></div>
          </div>
        )}

        {tab === "scans" && (
          <div className="card">
            <div className="card-hd"><span className="t-title">Scan-job monitor</span><Button variant="secondary" size="sm" icon="refresh">Refresh</Button></div>
            <div className="tbl-wrap" style={{ border: "none" }}>
              <table className="tbl"><thead><tr><th>Entity</th><th>Host</th><th>State</th><th>Progress</th><th>Started</th></tr></thead>
                <tbody>{window.DATA.ADMIN_SCANJOBS.map((s, i) => (
                  <tr key={i} style={{ cursor: "default" }}>
                    <td className="cell-strong">{s.entity}</td><td className="mono t-sm">{s.host}</td><td><StatusPill status={s.state} /></td>
                    <td style={{ width: 160 }}><div className="row gap-8"><ProgressBar value={s.pct} tone={s.pct === 100 ? "green" : ""} thin /><span className="faint t-xs t-num" style={{ width: 34 }}>{s.pct}%</span></div></td>
                    <td className="t-sm faint">{s.started}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "registry" && (
          <div className="card card-bd">
            <div className="row between" style={{ marginBottom: 14 }}><div><span className="t-title">Registry corrections</span><div className="faint t-sm">Fix names, types, population, domains and deadline tiers</div></div><Button variant="secondary" size="sm" icon="search">Find record</Button></div>
            <div className="grid grid-2" style={{ gap: 14 }}>
              <div className="field"><label>Legal name</label><input className="input" defaultValue="Metro Nashville–Davidson County" /></div>
              <div className="field"><label>Type</label><select className="select" defaultValue="county"><option value="county">Consolidated county</option><option value="municipality">Municipality</option><option value="school">School district</option><option value="special">Special district</option></select></div>
              <div className="field"><label>Population (source year)</label><input className="input" defaultValue="715,884 (2020)" /></div>
              <div className="field"><label>Deadline tier</label><input className="input" defaultValue="Tier I · April 26, 2027" disabled /></div>
              <div className="field" style={{ gridColumn: "1 / -1" }}><label>Known domains</label><input className="input" defaultValue="nashville.gov, nashville.legistar.com" /></div>
            </div>
            <Button variant="primary" size="sm" icon="check">Save corrections</Button>
          </div>
        )}
      </div>
      {toast && <div className="card" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 90, padding: "12px 18px", boxShadow: "var(--shadow-lg)", display: "flex", gap: 10, alignItems: "center" }}><Icon name="check_circle" size={18} style={{ color: "var(--green-600)" }} /><span style={{ fontWeight: 600, fontSize: 14 }}>{toast}</span></div>}
    </div>
  );
}

Object.assign(window, { Rollup, AdminConsole });
