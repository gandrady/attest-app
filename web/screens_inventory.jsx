/* ATTEST — Inventory explorer + document drawer */

const DISPO = {
  pending: { label: "Pending", tone: "neutral" },
  remediate: { label: "Remediate", tone: "red" },
  convert_html: { label: "Convert to HTML", tone: "navy" },
  archive: { label: "Archive", tone: "gold" },
  remove_log: { label: "Remove + log", tone: "neutral" },
  exception_confirmed: { label: "Exception", tone: "green" },
};

function DispoBadge({ d }) {
  const m = DISPO[d] || DISPO.pending;
  return <span className={"badge badge-" + m.tone}>{m.label}</span>;
}

function DocDrawer({ doc, user, onClose, onTriage }) {
  if (!doc) return null;
  const E = window.DATA.ENTITY;
  return (
    <Drawer open={true} onClose={onClose} subtitle={doc.id + " · " + doc.system} title={doc.name}
      footer={<React.Fragment><Button variant="ghost" onClick={onClose}>Close</Button><div className="grow" /><Button variant="secondary" icon="external">Open original</Button><Button variant="primary" icon="pencil" onClick={() => onTriage(doc)}>Triage this document</Button></React.Fragment>}>
      <div className="row gap-12" style={{ marginBottom: 18 }}>
        <ExtIcon ext={doc.ext} />
        <div className="grow">
          <div className="row gap-8 wrap"><DispoBadge d={doc.disposition} /><RiskPill tier={doc.riskTier} score={doc.risk} /></div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-bd" style={{ padding: 0 }}>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Department</span><span className="v">{doc.dept}</span></div>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Document type</span><span className="v">{doc.typeLabel}</span></div>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Posted date</span><span className="v">{doc.postedEst ? <Est value={doc.posted} estimated /> : <span className="t-num">{doc.posted}</span>}</span></div>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Pages</span><span className="v"><Est value={doc.pages} estimated={doc.pagesEst} /></span></div>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Owner</span><span className="v">{doc.owner || <span className="badge badge-amber">Unassigned</span>}</span></div>
          <div className="kv" style={{ padding: "10px 16px" }}><span className="k">Vendor cost (benchmark)</span><span className="v t-num">{money(doc.cost)}</span></div>
        </div>
      </div>

      {/* Exception analysis — machine proposed */}
      {doc.exception && (
        <div className={"card " + (doc.exception === "candidate" ? "proposed" : "")} style={{ marginBottom: 16 }}>
          <div className="card-bd">
            <div className="row between" style={{ marginBottom: 8 }}>
              <EngineTag agent="exception-agent v2" />
              {doc.conf && <ConfBars level={doc.conf} label={false} />}
            </div>
            {doc.exception === "candidate" && (
              <React.Fragment>
                <div className="badge badge-green" style={{ marginBottom: 8 }}><Icon name="archive" size={13} /> Exception candidate</div>
                <p className="t-sm">This document is dated before the {E.deadline} cutoff and appears unchanged since posting — it <b>looks like</b> an archived-content candidate under § 35.201(a). A counsel signature is required to make this a determination.</p>
              </React.Fragment>
            )}
            {doc.exception === "fails" && (
              <React.Fragment>
                <div className="badge badge-red" style={{ marginBottom: 8 }}><Icon name="x_circle" size={13} /> Cannot qualify</div>
                <p className="t-sm">This is an <b>active form</b> used to access services — the “killer caveat” of § 35.201(b) means no preexisting-document exception can ever apply. Route to remediation or HTML conversion.</p>
              </React.Fragment>
            )}
          </div>
        </div>
      )}

      {/* History */}
      <div className="t-label" style={{ margin: "4px 0 10px" }}>Document history</div>
      <div className="stack" style={{ gap: 0 }}>
        {[
          { who: "exception-agent v2", t: "agent", action: "Proposed " + (doc.exception === "fails" ? "fails-exception (active form)" : "archived-content candidate"), ts: "May 30" },
          { who: "classification-agent v2.3", t: "agent", action: "Classified as " + doc.typeLabel + " (" + (doc.conf || "med") + " confidence)", ts: "May 30" },
          { who: "Crawler", t: "system", action: "Discovered on " + doc.system, ts: "May 30" },
        ].map((h, i) => (
          <div key={i} className="row gap-10" style={{ padding: "10px 0", borderBottom: "1px solid var(--border-subtle)" }}>
            <span className="av av-sm" style={{ background: h.t === "agent" ? "var(--engine-100)" : "var(--ink-100)", color: h.t === "agent" ? "var(--engine-700)" : "var(--ink-600)" }}><Icon name={h.t === "agent" ? "cpu" : "scan"} size={13} /></span>
            <div className="grow"><div style={{ fontSize: 13, fontWeight: 600 }}>{h.action}</div><div className="faint t-xs">{h.who} · {h.ts}</div></div>
          </div>
        ))}
      </div>
    </Drawer>
  );
}

function TriageModal({ doc, user, onClose, onSave }) {
  const [dispo, setDispo] = useState(doc.disposition);
  const [note, setNote] = useState("");
  return (
    <Modal open={true} onClose={onClose} eyebrow={doc.id} title={"Triage · " + doc.name} width={560}
      footer={<React.Fragment><Button variant="ghost" onClick={onClose}>Cancel</Button><div className="grow" /><Button variant="primary" icon="check" onClick={() => onSave(dispo)}>Record disposition</Button></React.Fragment>}>
      <p className="muted t-sm" style={{ marginBottom: 14 }}>Per-document triage is the exception path — most documents move through bulk rules. This decision is recorded as <b>{user.name}</b>.</p>
      <div className="field"><label>Disposition</label>
        <div className="stack gap-8">
          {Object.entries(DISPO).filter(([k]) => k !== "pending").map(([k, m]) => (
            <button key={k} className={"chip" + (dispo === k ? " on" : "")} style={{ justifyContent: "flex-start", padding: "11px 14px" }} onClick={() => setDispo(k)}>
              <span className={"dot"} style={{ background: dispo === k ? "#fff" : "var(--" + (m.tone === "neutral" ? "ink-400" : m.tone === "navy" ? "navy-500" : m.tone + "-500") + ")" }} />{m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field"><label>Note <span className="faint">(optional)</span></label><textarea className="textarea" value={note} onChange={e => setNote(e.target.value)} placeholder="Context for the audit trail…" /></div>
    </Modal>
  );
}

function Inventory({ user }) {
  const ALL = window.DATA.DOCS;
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState("all");
  const [dispo, setDispo] = useState("all");
  const [source, setSource] = useState("all");
  const [drawer, setDrawer] = useState(null);
  const [triage, setTriage] = useState(null);
  const [toast, setToast] = useState(null);

  const rows = ALL.filter(d =>
    (!q || d.name.toLowerCase().includes(q.toLowerCase()) || d.id.toLowerCase().includes(q.toLowerCase())) &&
    (risk === "all" || d.riskTier === risk) &&
    (dispo === "all" || d.disposition === dispo) &&
    (source === "all" || d.system === source)
  );

  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Explorer" title="Inventory"
        sub={ALL.length + " of 831 documents shown in this demo. Filter, search and open any document — but remember: the math only works bulk-first."}
        actions={<React.Fragment><Button variant="secondary" icon="filter">Saved views</Button><Button variant="secondary" icon="download">Export CSV</Button></React.Fragment>} />

      <div className="row between wrap gap-12" style={{ marginBottom: 14 }}>
        <div className="searchbox" style={{ minWidth: 300 }}><Icon name="search" size={16} /><input placeholder="Search by name or ID…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search inventory" /></div>
        <div className="row gap-8 wrap">
          <select className="select" style={{ width: "auto" }} value={risk} onChange={e => setRisk(e.target.value)} aria-label="Risk filter"><option value="all">All risk</option><option value="high">High risk</option><option value="med">Medium</option><option value="low">Low</option></select>
          <select className="select" style={{ width: "auto" }} value={dispo} onChange={e => setDispo(e.target.value)} aria-label="Disposition filter"><option value="all">All dispositions</option>{Object.entries(DISPO).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}</select>
          <select className="select" style={{ width: "auto" }} value={source} onChange={e => setSource(e.target.value)} aria-label="Source filter"><option value="all">All sources</option><option value="web">Web</option><option value="legistar">Legistar</option></select>
        </div>
      </div>

      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 34 }}><input type="checkbox" className="checkbox" aria-label="Select all" /></th><th>Document</th><th>Dept</th><th>Type</th><th>Posted</th><th>Pages</th><th>Risk</th><th>Exception</th><th>Disposition</th></tr></thead>
          <tbody>
            {rows.map(d => (
              <tr key={d.id} onClick={() => setDrawer(d)} className={drawer && drawer.id === d.id ? "sel" : ""}>
                <td onClick={e => e.stopPropagation()}><input type="checkbox" className="checkbox" aria-label={"Select " + d.name} /></td>
                <td><div className="docname"><ExtIcon ext={d.ext} /><div className="cell-2"><span className="cell-strong">{d.name}</span><span className="faint t-xs t-num">{d.id}</span></div></div></td>
                <td className="t-sm">{d.dept}</td>
                <td className="t-sm muted">{d.typeLabel}</td>
                <td className="t-sm">{d.postedEst ? <Est value={d.posted} estimated /> : <span className="t-num faint">{d.posted}</span>}</td>
                <td><Est value={d.pages} estimated={d.pagesEst} /></td>
                <td><RiskPill tier={d.riskTier} score={d.risk} /></td>
                <td>{d.exception === "candidate" ? <span className="badge badge-engine"><Icon name="cpu" size={12} /> Candidate</span> : d.exception === "fails" ? <span className="badge badge-red">Cannot qualify</span> : <span className="faint t-xs">—</span>}</td>
                <td><DispoBadge d={d.disposition} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row between" style={{ marginTop: 12 }}><span className="faint t-sm">{rows.length} documents</span><span className="faint t-sm">Tip: select rows to create a bulk rule from this view</span></div>

      <DocDrawer doc={drawer} user={user} onClose={() => setDrawer(null)} onTriage={(d) => { setDrawer(null); setTriage(d); }} />
      {triage && <TriageModal doc={triage} user={user} onClose={() => setTriage(null)} onSave={(dp) => { setTriage(null); setToast("Disposition recorded for " + triage.id); setTimeout(() => setToast(null), 2600); }} />}
      {toast && <div className="card" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 90, padding: "12px 18px", boxShadow: "var(--shadow-lg)", display: "flex", gap: 10, alignItems: "center" }}><Icon name="check_circle" size={18} style={{ color: "var(--green-600)" }} /><span style={{ fontWeight: 600, fontSize: 14 }}>{toast}</span></div>}
    </div>
  );
}

Object.assign(window, { Inventory, DISPO, DispoBadge });
