/* ATTEST — Recommendations (card stack) + accept → bulk-rule sign flow */

function RecImpact({ rec }) {
  return (
    <div className="row gap-16 wrap">
      {rec.impactDollar !== 0 && (
        <div className="stack" style={{ gap: 1 }}>
          <span className="faint t-xs">Exposure impact</span>
          <span className="t-h3 t-num" style={{ color: "var(--green-600)" }}>{money(rec.impactDollar)}</span>
        </div>
      )}
      <div className="stack" style={{ gap: 1 }}>
        <span className="faint t-xs">% triaged</span>
        <span className="t-h3 t-num" style={{ color: "var(--navy-700)" }}>+{rec.impactPct}%</span>
      </div>
      <div className="stack" style={{ gap: 1 }}>
        <span className="faint t-xs">Documents</span>
        <span className="t-h3 t-num">{rec.count}</span>
      </div>
    </div>
  );
}

function RecCard({ rec, onAct, idx }) {
  const [why, setWhy] = useState(false);
  return (
    <div className="card proposed fade-up" style={{ animationDelay: (idx * 70) + "ms" }}>
      <div className="card-bd" style={{ background: "transparent" }}>
        <div className="row between gap-12" style={{ marginBottom: 12 }}>
          <div className="row gap-10">
            <span className="badge badge-neutral" style={{ background: "#fff" }}>#{rec.priority}</span>
            <EngineTag agent={rec.agent} />
            <ConfBars level={rec.conf} />
          </div>
          <button className="chip" onClick={() => setWhy(v => !v)}><Icon name="info" size={14} /> Why am I seeing this?</button>
        </div>

        <div className="row gap-14" style={{ alignItems: "flex-start" }}>
          <div className="av" style={{ width: 44, height: 44, borderRadius: 11, background: "#fff", border: "1px solid var(--engine-border)", color: "var(--engine-700)", flexShrink: 0 }}><Icon name={rec.icon} size={22} /></div>
          <div className="grow" style={{ minWidth: 0 }}>
            <h3 className="t-h3" style={{ marginBottom: 4 }}>{rec.title}</h3>
            <span className="badge badge-navy">{rec.basis}</span>
          </div>
        </div>

        {why && (
          <div className="callout callout-engine" style={{ marginTop: 14 }}>
            <Icon name="cpu" size={18} />
            <div><b>The engine’s reasoning.</b> {rec.finding} This is a <em>proposal</em>, not a determination — it becomes effective only when a named human acts on it.</div>
          </div>
        )}

        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 0, margin: "16px 0", border: "1px solid var(--border-subtle)", borderRadius: "var(--r-md)", overflow: "hidden", background: "#fff" }}>
          <div style={{ padding: "13px 15px", borderRight: "1px solid var(--border-subtle)" }}>
            <div className="t-label" style={{ marginBottom: 5 }}>What we recommend</div>
            <p className="t-sm">{rec.recommend}</p>
          </div>
          <div style={{ padding: "13px 15px" }}>
            <div className="t-label" style={{ marginBottom: 5, color: "var(--gold-700)" }}>What it needs from a human</div>
            <p className="t-sm">{rec.needs}</p>
          </div>
        </div>

        {rec.contingency && <Callout tone="amber" icon="alert"><b>Contingency:</b> {rec.contingency}</Callout>}

        <div className="row between wrap gap-16" style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border-subtle)" }}>
          <RecImpact rec={rec} />
          <div className="row gap-8">
            <Button variant="ghost" size="sm">Dismiss</Button>
            <Button variant="primary" size="sm" icon="arrow_right" onClick={() => onAct(rec)}>Review &amp; apply</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Accept → bulk-rule preview / sign modal ---- */
function AcceptModal({ rec, user, mode, onClose, onApplied }) {
  const [step, setStep] = useState(0); // 0 preview, 1 sign, 2 done
  const [contingency, setContingency] = useState(rec.contingency || "");
  const [capacity, setCapacity] = useState("Town Clerk, acting as ADA/Title II Coordinator");
  const canSign = user.roleKey === "counsel" || user.roleKey === "coordinator" || mode === "solo";
  const isException = rec.basis.startsWith("§");
  const samples = window.DATA.DOCS.filter(d => rec.criteria.type === "any" || d.type === rec.criteria.type).slice(0, 5);

  const foot = step === 0
    ? <React.Fragment><Button variant="ghost" onClick={onClose}>Cancel</Button><div className="grow" /><Button variant="primary" iconRight="arrow_right" onClick={() => setStep(1)}>Looks right — continue</Button></React.Fragment>
    : step === 1
      ? <React.Fragment><Button variant="ghost" onClick={() => setStep(0)}>Back</Button><div className="grow" />
          {isException && !canSign
            ? <Button variant="gold" icon="mail" onClick={() => setStep(2)}>Send to counsel for signature</Button>
            : <Button variant="primary" icon="shield" onClick={() => { setStep(2); }}>Sign &amp; apply rule</Button>}
        </React.Fragment>
      : <Button variant="primary" onClick={onApplied}>Done</Button>;

  return (
    <Modal open={true} onClose={onClose} eyebrow={"Bulk rule · " + rec.basis} title={step === 2 ? "Recorded" : rec.title} width={680} footer={foot}>
      {step === 0 && (
        <div>
          <Callout tone="engine" icon="cpu"><b>{rec.agent}</b> proposed this. Review the matched documents below; nothing is changed until a named human signs.</Callout>
          <div className="row between" style={{ margin: "16px 0 8px" }}>
            <span className="t-title">{rec.count} matched documents</span>
            <span className="faint t-sm">Showing {samples.length} sample{samples.length > 1 ? "s" : ""}</span>
          </div>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Document</th><th>Posted</th><th>Risk</th><th>Pages</th></tr></thead>
              <tbody>
                {samples.map(d => (
                  <tr key={d.id} style={{ cursor: "default" }}>
                    <td><div className="docname"><ExtIcon ext={d.ext} /><span className="cell-strong" style={{ fontSize: 13 }}>{d.name}</span></div></td>
                    <td className="t-num faint">{d.posted}</td>
                    <td><RiskPill tier={d.riskTier} /></td>
                    <td><Est value={d.pages} estimated={d.pagesEst} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {step === 1 && (
        <div>
          <div className="callout callout-gold" style={{ marginBottom: 18 }}><Icon name="gavel" size={18} /><div><b>This is a legal determination, recorded under your name.</b> Attest doesn’t give legal advice — your signature records the call you’re making as {user.role}.</div></div>
          <div className="kv"><span className="k">Action</span><span className="v">{rec.recommend.split(".")[0]}</span></div>
          <div className="kv"><span className="k">Legal basis</span><span className="v">{rec.basis}</span></div>
          <div className="kv"><span className="k">Documents affected</span><span className="v">{rec.count}</span></div>
          <div className="kv"><span className="k">Projected exposure change</span><span className="v" style={{ color: "var(--green-600)" }}>{money(rec.impactDollar)}</span></div>
          {(rec.contingency || isException) && (
            <div className="field" style={{ marginTop: 16 }}><label>Contingency (tracked to completion)</label><textarea className="textarea" value={contingency} onChange={e => setContingency(e.target.value)} /></div>
          )}
          {mode === "solo" && rec.basis.startsWith("§") && (
            <Callout tone="gold" icon="users"><b>Many entities have their attorney sign exception determinations.</b> You can invite counsel to review, or sign yourself — both are legitimate and both are recorded.</Callout>
          )}
          <div className="field"><label>Signer</label>
            {isException && !canSign
              ? <Callout tone="amber" icon="lock"><b>Role gate:</b> exception rules require <b>Counsel</b> or <b>ADA Coordinator</b>. As {user.role}, you can prepare this rule and route it to counsel to sign.</Callout>
              : <CapacityDeclaration user={user} mode={mode} capacity={capacity} onCapacity={setCapacity} />}
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="center" style={{ padding: "20px 0" }}>
          <div className="av" style={{ width: 56, height: 56, background: "var(--green-50)", color: "var(--green-600)", margin: "0 auto 16px" }}><Icon name="check_circle" size={30} /></div>
          <h3 className="t-h2" style={{ marginBottom: 6 }}>{isException && !canSign ? "Routed to counsel" : "Rule applied to " + rec.count + " documents"}</h3>
          <p className="muted" style={{ maxWidth: 420, margin: "0 auto 16px" }}>
            {isException && !canSign
              ? "Marcus Reyes (Counsel) will see this in their sign-off queue. You’ll be notified when it’s signed."
              : "Each document now carries this determination. The audit trail recorded the engine’s proposal and your signature as two linked entries."}
          </p>
          <div className="row gap-8" style={{ justifyContent: "center" }}><span className="badge badge-engine"><Icon name="cpu" size={13} /> Proposed by {rec.agent}</span><Icon name="arrow_right" size={16} style={{ color: "var(--text-tertiary)" }} /><span className="badge badge-gold"><Icon name="user" size={13} /> Decided by {user.name}</span></div>
        </div>
      )}
    </Modal>
  );
}

function Recommendations({ user, mode }) {
  const [active, setActive] = useState(null);
  const [applied, setApplied] = useState([]);
  const recs = window.DATA.RECS.filter(r => !applied.includes(r.id));
  const totalDollar = recs.reduce((s, r) => s + r.impactDollar, 0);
  return (
    <div className="page fade-up">
      <PageHead eyebrow="Phase 3 · Decide" title="Recommendations"
        sub="The engine pre-computed your highest-impact bulk actions. Each card shows what it found, what it recommends, what it needs from a human, and the projected effect — accept to flow into a counsel-signed rule."
        actions={<Button variant="secondary" icon="sliders">Automation settings</Button>} />

      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        <Tile label="Open recommendations" icon="sparkle" value={recs.length} sub="ordered by impact" />
        <Tile label="If you accept all" icon="trend_down" value={money(totalDollar)} sub="projected exposure reduction" accent="var(--green-600)" />
        <Tile label="Triage progress" icon="check_circle" value="38% → 62%" sub="across these four actions" accent="var(--navy-700)" />
      </div>

      {recs.length === 0 ? (
        <div className="card card-bd center" style={{ padding: 48 }}>
          <Icon name="check_circle" size={36} style={{ color: "var(--green-600)" }} />
          <h3 className="t-h2" style={{ margin: "12px 0 4px" }}>All caught up</h3>
          <p className="muted">You’ve acted on every recommendation. New ones appear after each re-scan.</p>
        </div>
      ) : (
        <div className="stack gap-16">{recs.map((r, i) => <RecCard key={r.id} rec={r} idx={i} onAct={setActive} />)}</div>
      )}

      {active && <AcceptModal rec={active} user={user} mode={mode} onClose={() => setActive(null)} onApplied={() => { setApplied(a => [...a, active.id]); setActive(null); }} />}
    </div>
  );
}

Object.assign(window, { Recommendations });
