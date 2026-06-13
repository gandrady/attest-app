/* ATTEST — Counsel sign-off queue */

function SignoffDetail({ item, user, onClose, onResolve }) {
  const samples = window.DATA.DOCS.filter(d => d.type === "minutes_agenda").slice(0, item.samples);
  return (
    <Drawer open={true} onClose={onClose} width={620} subtitle={item.kind === "rule" ? "Bulk rule · awaiting signature" : "Determination · awaiting acknowledgment"} title={item.title}
      footer={<React.Fragment>
        <Button variant="ghost" onClick={onClose}>Close</Button><div className="grow" />
        <Button variant="danger" icon="x" onClick={() => onResolve(item, "rejected")}>Reject</Button>
        <Button variant="success" icon="shield" onClick={() => onResolve(item, "signed")}>Sign as {user.initials}</Button>
      </React.Fragment>}>
      <div className="row gap-8 wrap" style={{ marginBottom: 16 }}>
        <span className="badge badge-navy">{item.basis}</span>
        <span className="badge badge-neutral">{item.count} documents</span>
        {item.exposure !== 0 && <span className="badge badge-green">{money(item.exposure)} exposure</span>}
        <span className="badge badge-amber"><Icon name="clock" size={12} /> waiting {item.waiting}d</span>
      </div>

      <div className="callout callout-engine" style={{ marginBottom: 16 }}>
        <Icon name="cpu" size={18} />
        <div><b>Proposed by {item.proposedBy}.</b>{item.conf && <span> Confidence: <b>{item.conf}</b>.</span>} This is a machine proposal — your signature is what makes it a determination of record.</div>
      </div>

      <div className="t-label" style={{ marginBottom: 6 }}>Plain-English rationale</div>
      <p className="t-body" style={{ marginBottom: 16 }}>{item.rationale}</p>

      {item.contingency && <Callout tone="amber" icon="alert"><b>Contingency you’re signing against:</b> {item.contingency} Attest will track this to completion and show you whether it actually happened.</Callout>}

      <div className="row between" style={{ margin: "18px 0 8px" }}>
        <span className="t-title">Inspect the sample</span>
        <span className="faint t-sm">{samples.length} of {item.count}</span>
      </div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Document</th><th>Posted</th><th>Risk</th></tr></thead>
          <tbody>
            {samples.map(d => (
              <tr key={d.id} style={{ cursor: "default" }}>
                <td><div className="docname"><ExtIcon ext={d.ext} /><span className="cell-strong" style={{ fontSize: 13 }}>{d.name}</span></div></td>
                <td className="t-num faint">{d.posted}</td>
                <td><RiskPill tier={d.riskTier} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout tone="navy" icon="shield"><b>Whatever you decide is recorded as you.</b> The engine’s proposal and your signature are stored as two linked audit entries — counsel can always reconstruct the boundary between machine and human.</Callout>
    </Drawer>
  );
}

function Signoffs({ user, mode }) {
  const [items, setItems] = useState(window.DATA.SIGNOFFS);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState(null);
  const isCounsel = user.roleKey === "counsel" || user.roleKey === "coordinator" || mode === "solo";

  const resolve = (item, outcome) => {
    setItems(list => list.filter(i => i.id !== item.id));
    setDetail(null);
    setToast(outcome === "signed" ? "Signed — recorded as " + user.name : "Rejected — sent back with your note");
    setTimeout(() => setToast(null), 2800);
  };

  return (
    <div className="page fade-up">
      <PageHead eyebrow="Counsel" title="Sign-off queue"
        sub="Pending rules and determinations, each with the engine’s rationale and a document sample. Designed so a busy attorney can clear the queue in minutes — with full confidence in what they’re signing." />

      {!isCounsel && <Callout tone="amber" icon="info"><b>You’re viewing as {user.role}.</b> Signing is gated to Counsel and the ADA Coordinator. Switch personas (top-right) to Marcus Reyes to sign.</Callout>}
      {mode === "solo" && <Callout tone="gold" icon="user"><b>Solo mode.</b> You can sign these yourself — each signature records your acting capacity (e.g. “Town Clerk, acting as ADA/Title II Coordinator”), producing the same audit record a full team would. Inviting counsel is encouraged but optional.</Callout>}

      <div className="grid grid-3" style={{ margin: "18px 0 22px" }}>
        <Tile label="Awaiting your signature" icon="gavel" value={items.length} sub="rules + determinations" />
        <Tile label="Oldest item" icon="clock" value={items.length ? Math.max(...items.map(i => i.waiting)) + "d" : "—"} sub="waiting" accent="var(--amber-700)" />
        <Tile label="Exposure tied up" icon="trend_down" value={moneyK(Math.abs(items.reduce((s, i) => s + i.exposure, 0)))} sub="unlocked once signed" accent="var(--green-600)" />
      </div>

      {items.length === 0 ? (
        <div className="card card-bd center" style={{ padding: 48 }}>
          <Icon name="check_circle" size={36} style={{ color: "var(--green-600)" }} />
          <h3 className="t-h2" style={{ margin: "12px 0 4px" }}>Queue cleared</h3>
          <p className="muted">Nothing awaits your signature. The audit trail holds everything you’ve decided.</p>
        </div>
      ) : (
        <div className="stack gap-12">
          {items.map(item => (
            <div key={item.id} className="card decided" style={{ borderLeftColor: item.kind === "rule" ? "var(--gold-500)" : "var(--engine-500)" }}>
              <div className="card-bd">
                <div className="row between gap-12" style={{ marginBottom: 10 }}>
                  <div className="row gap-10 wrap">
                    <span className="badge badge-navy">{item.kind === "rule" ? "Bulk rule" : "Determination"}</span>
                    <span className="badge badge-neutral">{item.basis}</span>
                    <span className="badge badge-amber"><Icon name="clock" size={12} /> {item.waiting}d</span>
                  </div>
                  <div className="row gap-8"><EngineTag agent={item.proposedBy} />{item.conf && <ConfBars level={item.conf} label={false} />}</div>
                </div>
                <h3 className="t-h3" style={{ marginBottom: 6 }}>{item.title}</h3>
                <p className="muted t-sm" style={{ marginBottom: 14, maxWidth: 760 }}>{item.rationale}</p>
                <div className="row between wrap gap-16">
                  <div className="row gap-20">
                    <div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Documents</span><span className="t-title t-num">{item.count}</span></div>
                    {item.exposure !== 0 && <div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Exposure</span><span className="t-title t-num" style={{ color: "var(--green-600)" }}>{money(item.exposure)}</span></div>}
                    <div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Sample</span><span className="t-title t-num">{item.samples} docs</span></div>
                  </div>
                  <div className="row gap-8">
                    <Button variant="secondary" size="sm" icon="eye" onClick={() => setDetail(item)}>Inspect</Button>
                    <Button variant="ghost" size="sm" disabled={!isCounsel} onClick={() => resolve(item, "rejected")}>Reject</Button>
                    <Button variant="success" size="sm" icon="shield" disabled={!isCounsel} onClick={() => resolve(item, "signed")}>Sign</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {detail && <SignoffDetail item={detail} user={user} onClose={() => setDetail(null)} onResolve={resolve} />}
      {toast && <div className="card" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 90, padding: "12px 18px", boxShadow: "var(--shadow-lg)", display: "flex", gap: 10, alignItems: "center" }}><Icon name="shield" size={18} style={{ color: "var(--green-600)" }} /><span style={{ fontWeight: 600, fontSize: 14 }}>{toast}</span></div>}
    </div>
  );
}

Object.assign(window, { Signoffs });
