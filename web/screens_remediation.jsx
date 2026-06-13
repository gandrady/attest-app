/* ATTEST — Remediation: pipeline, conversion review, verification, contingency */

const PIPE = ["Queued", "Sent to vendor", "Returned", "Verified", "Done"];

function Pipeline({ stage, kind }) {
  const labels = kind === "archive" ? ["Rule signed", "Archive created", "Docs moved", "Verified", "Done"]
    : kind === "remove" ? ["Decided", "Removed", "Request log linked", "Verified", "Done"] : PIPE;
  return (
    <div className="row" style={{ gap: 0 }}>
      {labels.map((l, i) => (
        <div key={l} className="row grow" style={{ gap: 0 }}>
          <div className="stack center" style={{ gap: 4, flexShrink: 0 }}>
            <span className="ph-ico" style={{ width: 22, height: 22, ...(i < stage ? { background: "var(--green-600)", color: "#fff", borderColor: "var(--green-600)" } : i === stage ? { background: "var(--navy-800)", color: "#fff", borderColor: "var(--navy-800)" } : {}) }}>{i < stage ? <Icon name="check" size={11} /> : <span style={{ fontSize: 10 }}>{i + 1}</span>}</span>
            <span className="t-xs faint" style={{ whiteSpace: "nowrap", fontWeight: i === stage ? 700 : 500, color: i <= stage ? "var(--text-primary)" : "var(--text-tertiary)" }}>{l}</span>
          </div>
          {i < labels.length - 1 && <div style={{ height: 2, flex: 1, background: i < stage ? "var(--green-500)" : "var(--border-default)", margin: "0 6px", marginBottom: 18 }} />}
        </div>
      ))}
    </div>
  );
}

const BATCHES = [
  { id: "B-12", name: "Active forms → vendor packet", kind: "vendor", count: 27, stage: 1, exposure: 9400, note: "Complex/fillable forms · benchmark $60.50/pg" },
  { id: "B-13", name: "Simple forms → HTML conversion", kind: "convert", count: 61, stage: 2, exposure: 5200, note: "Conversion agent output awaiting review" },
  { id: "B-09", name: "Pre-2024 minutes → archive", kind: "archive", count: 214, stage: 2, exposure: 31000, note: "Contingency: labeled archive area" },
  { id: "B-07", name: "Duplicate notices → remove + log", kind: "remove", count: 18, stage: 1, exposure: 1100, note: "Request-access log linked" },
];

function ConversionReview({ onClose }) {
  return (
    <Modal open={true} onClose={onClose} eyebrow="Conversion review · D-0412" title="Original vs. generated HTML" width={920}
      footer={<React.Fragment><Button variant="ghost" onClick={onClose}>Close</Button><div className="grow" /><Button variant="danger" icon="x">Reject</Button><Button variant="secondary" icon="pencil">Edit HTML</Button><Button variant="success" icon="check">Approve &amp; publish</Button></React.Fragment>}>
      <div className="row gap-8" style={{ marginBottom: 12 }}><EngineTag agent="conversion-agent v1" /><ConfBars level="high" /><span className="faint t-sm" style={{ marginLeft: "auto" }}>Approve to publish · nothing goes live without your sign-off</span></div>
      <div className="grid grid-2" style={{ gap: 14 }}>
        <div className="card" style={{ background: "var(--ink-50)" }}>
          <div className="card-hd" style={{ padding: "10px 14px" }}><span className="t-label">Original PDF</span><ExtIcon ext="pdf" /></div>
          <div className="card-bd" style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, lineHeight: 1.7, color: "var(--ink-600)" }}>
            <div>BL2024-318</div><div>AN ORDINANCE amending Title 15 of</div><div>the Metropolitan Code regarding</div><div>stormwater management...</div><div style={{ marginTop: 8, color: "var(--red-600)" }}>⚠ untagged heading</div><div style={{ color: "var(--red-600)" }}>⚠ no reading order</div><div style={{ color: "var(--red-600)" }}>⚠ table missing headers</div>
          </div>
        </div>
        <div className="card">
          <div className="card-hd" style={{ padding: "10px 14px" }}><span className="t-label" style={{ color: "var(--green-700)" }}>Generated semantic HTML</span><ExtIcon ext="html" /></div>
          <div className="card-bd t-sm" style={{ lineHeight: 1.6 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>BL2024-318</div>
            <div style={{ fontWeight: 700, marginTop: 6 }}>An ordinance amending Title 15</div>
            <p style={{ marginTop: 4 }}>...regarding stormwater management.</p>
            <div className="row gap-6 wrap" style={{ marginTop: 10 }}><span className="badge badge-green"><Icon name="check" size={12} /> Headings tagged</span><span className="badge badge-green"><Icon name="check" size={12} /> Reading order</span><span className="badge badge-green"><Icon name="check" size={12} /> Table headers</span></div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Remediation({ user }) {
  const [tab, setTab] = useState("batches");
  const [conv, setConv] = useState(false);
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Phase 4 · Fix" title="Remediation"
        sub="Dispositions are decisions — this is where Attest manages the follow-through to done. No competitor tracks completion; you will."
        actions={<Button variant="secondary" icon="download">Export vendor packet</Button>} />

      <div className="row between" style={{ marginBottom: 18 }}>
        <Segmented value={tab} onChange={setTab} options={[{ value: "batches", label: "Batches" }, { value: "conversion", label: "Conversion review" }, { value: "verify", label: "Verification" }, { value: "contingency", label: "Contingencies" }]} />
      </div>

      {tab === "batches" && (
        <div className="stack gap-12">
          {BATCHES.map(b => (
            <div key={b.id} className="card card-bd">
              <div className="row between gap-12" style={{ marginBottom: 16 }}>
                <div className="row gap-12">
                  <span className="av" style={{ width: 38, height: 38, borderRadius: 9, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name={b.kind === "vendor" ? "package" : b.kind === "convert" ? "html" : b.kind === "archive" ? "archive" : "x_circle"} size={19} /></span>
                  <div><div className="row gap-8"><span className="t-title">{b.name}</span><span className="faint t-xs t-num">{b.id}</span></div><span className="faint t-sm">{b.count} documents · {b.note}</span></div>
                </div>
                <div className="row gap-10">
                  {b.kind === "convert" && <Button variant="primary" size="sm" icon="eye" onClick={() => setConv(true)}>Review conversions</Button>}
                  {b.kind === "vendor" && <Button variant="secondary" size="sm" icon="external">Open packet</Button>}
                  <span className="badge badge-green">{moneyK(b.exposure)}</span>
                </div>
              </div>
              <Pipeline stage={b.stage} kind={b.kind} />
            </div>
          ))}
        </div>
      )}

      {tab === "conversion" && (
        <div className="card card-bd">
          <div className="row between" style={{ marginBottom: 14 }}><div><span className="t-title">53 documents converted, awaiting review</span><div className="faint t-sm">Side-by-side original vs. agent-generated HTML · approve, edit or reject</div></div><EngineTag agent="conversion-agent v1" /></div>
          <div className="tbl-wrap">
            <table className="tbl"><thead><tr><th>Document</th><th>Type</th><th>Agent confidence</th><th>Status</th><th></th></tr></thead>
              <tbody>{window.DATA.DOCS.filter(d => d.type === "ordinance_legal" || d.type === "minutes_agenda").slice(0, 5).map(d => (
                <tr key={d.id} onClick={() => setConv(true)}><td><div className="docname"><ExtIcon ext={d.ext} /><span className="cell-strong" style={{ fontSize: 13 }}>{d.name}</span></div></td><td className="t-sm muted">{d.typeLabel}</td><td><ConfBars level={d.conf || "high"} label={false} /></td><td><span className="badge badge-engine">Awaiting review</span></td><td><Button variant="ghost" size="sm" iconRight="chevron_right">Review</Button></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "verify" && (
        <div className="stack gap-16">
          <Callout tone="engine" icon="cpu"><b>verification-agent v1</b> checks tag structure, reading order, alt text and form labels — but nothing is marked “done” without human sampling. Inspect <b>1 in 10</b> currently.</Callout>
          <div className="card">
            <div className="card-hd"><span className="t-title">Verification reports</span><div className="row gap-10"><span className="faint t-sm">Sampling rate</span><Segmented value="10" onChange={() => {}} options={[{ value: "10", label: "1 in 10" }, { value: "5", label: "1 in 5" }, { value: "1", label: "All" }]} /></div></div>
            <div className="tbl-wrap" style={{ border: "none", borderRadius: 0 }}>
              <table className="tbl"><thead><tr><th>Document</th><th>Tags</th><th>Reading order</th><th>Alt text</th><th>Form labels</th><th>Result</th></tr></thead>
                <tbody>{[
                  { id: "D-0773", name: "Business Tax Application", c: [1, 1, 1, 1] },
                  { id: "D-0808", name: "Sample Ballot — Aug 2024", c: [1, 1, 0, 1] },
                  { id: "D-0922", name: "Health Plan Enrollment", c: [1, 1, 1, 1] },
                  { id: "D-0612", name: "Food Permit Application", c: [1, 0, 1, 1] },
                ].map(r => {
                  const pass = r.c.every(x => x);
                  return <tr key={r.id} style={{ cursor: "default" }}><td><div className="docname"><ExtIcon ext="pdf" /><span className="cell-strong" style={{ fontSize: 13 }}>{r.name}</span></div></td>{r.c.map((x, i) => <td key={i}><Icon name={x ? "check_circle" : "x_circle"} size={17} style={{ color: x ? "var(--green-600)" : "var(--red-600)" }} /></td>)}<td>{pass ? <span className="badge badge-green"><Icon name="check" size={12} /> Passed</span> : <span className="badge badge-amber">Needs fix</span>}</td></tr>;
                })}</tbody>
              </table>
            </div>
            <div className="card-bd row between"><span className="faint t-sm">2 of 4 sampled passed all checks · conformance reports retained as evidence</span><Button variant="success" size="sm" icon="shield">Batch sign-off</Button></div>
          </div>
        </div>
      )}

      {tab === "contingency" && (
        <div className="card">
          <div className="card-hd"><span className="t-title">Contingency tracker</span><span className="faint t-sm">Conditions counsel signed against — verified to completion</span></div>
          <div className="tbl-wrap" style={{ border: "none" }}>
            <table className="tbl"><thead><tr><th>Rule</th><th>Contingency</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead>
              <tbody>{[
                { r: "Pre-2024 minutes → archive", c: "Move 214 docs to labeled archive area", o: "Priya Nadeau", due: "Q3 2026", s: "in_progress" },
                { r: "Third-party reports → exception", c: "Confirm no posting contract exists", o: "Marcus Reyes", due: "Jun 30", s: "pending" },
                { r: "Duplicate notices → remove", c: "Confirm removal + link request log", o: "Sam Okafor", due: "Jun 20", s: "done" },
              ].map((x, i) => (
                <tr key={i} style={{ cursor: "default" }}><td className="cell-strong" style={{ fontSize: 13 }}>{x.r}</td><td className="t-sm">{x.c}</td><td className="t-sm"><span className="row gap-6"><Avatar name={x.o} size="sm" />{x.o.split(" ")[0]}</span></td><td className="t-sm t-num faint">{x.due}</td><td>{x.s === "done" ? <span className="badge badge-green"><Icon name="check" size={12} /> Verified</span> : x.s === "in_progress" ? <span className="badge badge-navy">In progress</span> : <span className="badge badge-amber">Pending</span>}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      {conv && <ConversionReview onClose={() => setConv(false)} />}
    </div>
  );
}

Object.assign(window, { Remediation });
