/* ATTEST — Work queues (dept owner) + Review queues (keyboard classification) */

function WorkQueues({ user }) {
  const T = window.DATA.TASKS;
  const myDocs = window.DATA.DOCS.filter(d => d.owner === "Sam Okafor" || d.dept === "Finance").slice(0, 6);
  return (
    <div className="page fade-up">
      <PageHead eyebrow={"Finance · " + user.name} title="Your work queue"
        sub="Exactly what’s yours and what to do with it. Clear a task and the program moves — your progress rolls up to the coordinator automatically." />

      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        <Tile label="Your documents" icon="layers" value="96" sub="52% triaged" />
        <Tile label="Open tasks" icon="list_checks" value={T.reduce((s, t) => s + t.count, 0)} sub="across 3 task types" accent="var(--amber-700)" />
        <Tile label="Your progress" icon="trend_up" value="52%" sub="+8% this week" accent="var(--green-600)" />
      </div>

      <h3 className="t-h3" style={{ marginBottom: 12 }}>Tasks assigned to you</h3>
      <div className="stack gap-12" style={{ marginBottom: 28 }}>
        {T.map(t => (
          <div key={t.id} className="card card-bd row between gap-12">
            <div className="row gap-12">
              <span className="av" style={{ width: 38, height: 38, borderRadius: 9, background: t.priority === "high" ? "var(--amber-50)" : "var(--navy-50)", color: t.priority === "high" ? "var(--amber-700)" : "var(--navy-700)" }}><Icon name={t.kind === "confirm_date" ? "calendar" : t.kind === "verify_removal" ? "check_circle" : "list_checks"} size={19} /></span>
              <div><div className="row gap-8"><span className="t-title">{t.label}</span><span className="badge badge-neutral">{t.count}</span></div><span className="faint t-sm">Due {t.due}{t.priority === "high" ? " · unblocks exception evaluation" : ""}</span></div>
            </div>
            <Button variant={t.priority === "high" ? "primary" : "secondary"} size="sm" iconRight="arrow_right">Start</Button>
          </div>
        ))}
      </div>

      <h3 className="t-h3" style={{ marginBottom: 12 }}>Your documents</h3>
      <div className="tbl-wrap">
        <table className="tbl"><thead><tr><th>Document</th><th>Type</th><th>Posted</th><th>Risk</th><th>Disposition</th></tr></thead>
          <tbody>{myDocs.map(d => (
            <tr key={d.id} style={{ cursor: "default" }}><td><div className="docname"><ExtIcon ext={d.ext} /><span className="cell-strong" style={{ fontSize: 13 }}>{d.name}</span></div></td><td className="t-sm muted">{d.typeLabel}</td><td className="t-sm">{d.postedEst ? <Est value={d.posted} estimated /> : <span className="t-num faint">{d.posted}</span>}</td><td><RiskPill tier={d.riskTier} /></td><td><DispoBadge d={d.disposition} /></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

const TYPE_LABELS = { active_form: "Active form", minutes_agenda: "Minutes / agenda", ordinance_legal: "Ordinance / legal", budget_financial: "Budget / financial", report_plan: "Report / plan", notice: "Notice", map: "Map", ballot: "Ballot", procurement: "Procurement", spreadsheet_data: "Spreadsheet / data", general: "General" };

function ReviewQueues() {
  const Q = window.DATA.REVIEW_QUEUE;
  const [idx, setIdx] = useState(0);
  const [corrections, setCorrections] = useState(0);
  const [done, setDone] = useState([]);
  const cur = Q[idx];

  const advance = (corrected) => {
    if (corrected) setCorrections(c => c + 1);
    setDone(d => [...d, cur.id]);
    setIdx(i => Math.min(Q.length, i + 1));
  };

  useEffect(() => {
    const h = e => {
      if (!cur) return;
      if (e.key === "Enter") advance(false);
      if (e.key.toLowerCase() === "c") advance(true);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [idx, cur]);

  return (
    <div className="page fade-up">
      <PageHead eyebrow="Phase 3 · Decide" title="Classification review"
        sub="Low-confidence classifications routed here for fast human accept/correct. Keyboard-driven and built for hundred-item sessions — every correction trains the agent." />

      <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr", alignItems: "start" }}>
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-hd"><div className="row gap-10"><EngineTag agent="classification-agent v2.3" /><span className="faint t-sm">{Math.min(idx + 1, Q.length)} of {Q.length}</span></div><span className="badge badge-amber">Low confidence</span></div>
          {cur ? (
            <div className="card-bd">
              <div className="row gap-12" style={{ marginBottom: 18 }}><ExtIcon ext={cur.ext} /><div><div className="t-title">{cur.name}</div><span className="faint t-xs t-num">{cur.id}</span></div></div>
              <div className="callout callout-engine" style={{ marginBottom: 18 }}><Icon name="cpu" size={18} /><div>The agent proposes this is <b>{TYPE_LABELS[cur.proposed]}</b> — but with <ConfBars level={cur.conf} label={false} /> confidence. Accept it, or pick the right type.</div></div>
              <div className="t-label" style={{ marginBottom: 8 }}>Proposed</div>
              <button className="chip on" style={{ padding: "11px 16px", fontSize: 14, marginBottom: 14 }} onClick={() => advance(false)}><Icon name="check" size={15} /> {TYPE_LABELS[cur.proposed]} <span style={{ opacity: .7, marginLeft: 4 }}>↵ Enter</span></button>
              <div className="t-label" style={{ marginBottom: 8 }}>Or correct to</div>
              <div className="row gap-8 wrap">{cur.alt.map(a => (<button key={a} className="chip" style={{ padding: "9px 14px" }} onClick={() => advance(true)}>{TYPE_LABELS[a]}</button>))}<button className="chip" style={{ padding: "9px 14px" }}>Other…</button></div>
            </div>
          ) : (
            <div className="card-bd center" style={{ padding: 48 }}><Icon name="check_circle" size={36} style={{ color: "var(--green-600)" }} /><h3 className="t-h2" style={{ margin: "12px 0 4px" }}>Session complete</h3><p className="muted">You reviewed {Q.length} items{corrections > 0 ? " and made " + corrections + " corrections" : ""}.</p></div>
          )}
          <div className="card-bd" style={{ borderTop: "1px solid var(--border-subtle)", background: "var(--ink-50)" }}>
            <div className="row gap-16 faint t-xs"><span><kbd style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>↵</kbd> accept</span><span><kbd style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>C</kbd> correct</span><span className="grow" /><span>Keyboard-first by design</span></div>
          </div>
        </div>

        <div className="stack gap-16">
          <div className="card card-bd">
            <div className="t-label" style={{ marginBottom: 10 }}>This session</div>
            <div className="row between" style={{ marginBottom: 14 }}><div className="stack" style={{ gap: 1 }}><span className="faint t-xs">Reviewed</span><span className="t-h2 t-num">{done.length}</span></div><div className="stack" style={{ gap: 1, textAlign: "right" }}><span className="faint t-xs">Corrections</span><span className="t-h2 t-num" style={{ color: "var(--gold-700)" }}>{corrections}</span></div></div>
            <ProgressBar value={(done.length / Q.length) * 100} tone="green" />
          </div>
          {corrections > 0 && (
            <Callout tone="gold" icon="sparkle"><b>Got it — {corrections} correction{corrections > 1 ? "s" : ""} this session will improve future classification.</b> Reviewing here trains your assistant, not fixes a broken machine.</Callout>
          )}
          <Callout tone="navy" icon="shield">Every accept and correction is recorded in the audit trail, attributed to you and linked to the agent’s original proposal.</Callout>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { WorkQueues, ReviewQueues });
