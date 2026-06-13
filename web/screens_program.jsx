/* ATTEST — Program dashboard: burn-down, phase checklist, dept scorecards, activity feed */

function BurndownChart() {
  const data = window.DATA.BURNDOWN;
  const W = 640, H = 220, pad = { l: 44, r: 16, t: 16, b: 28 };
  const max = 280, min = 0;
  const x = i => pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r);
  const y = v => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const solid = data.filter(d => !d.proj);
  const splitIdx = solid.length - 1;
  const linePath = (pts) => pts.map((d, i) => (i === 0 ? "M" : "L") + x(data.indexOf(d)) + " " + y(d.v)).join(" ");
  const solidPath = linePath(solid);
  const projData = data.slice(splitIdx);
  const projPath = projData.map((d, i) => (i === 0 ? "M" : "L") + x(data.indexOf(d)) + " " + y(d.v)).join(" ");
  const areaPath = solidPath + " L" + x(splitIdx) + " " + y(0) + " L" + x(0) + " " + y(0) + " Z";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Open exposure burning down over time from $271K to a projected $52K">
      <defs><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--navy-500)" stopOpacity="0.22" /><stop offset="1" stopColor="var(--navy-500)" stopOpacity="0" /></linearGradient></defs>
      {[0, 70, 140, 210, 280].map(v => (
        <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--border-subtle)" /><text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="10.5" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">${v}K</text></g>
      ))}
      <path d={areaPath} fill="url(#bd)" />
      <path d={solidPath} fill="none" stroke="var(--navy-600)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={projPath} fill="none" stroke="var(--green-500)" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.v)} r={d.proj ? 3 : 4} fill={d.proj ? "var(--green-500)" : "var(--navy-700)"} stroke="#fff" strokeWidth="1.5" />
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="var(--text-tertiary)">{d.m}</text>
        </g>
      ))}
      <text x={x(0) + 4} y={y(271) - 10} fontSize="11" fontWeight="700" fill="var(--navy-700)">$271K</text>
      <text x={x(data.length - 1)} y={y(52) - 10} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--green-700)">proj. $52K</text>
    </svg>
  );
}

function Program({ go }) {
  const K = window.DATA.KPI, P = window.DATA.PHASES, D = window.DATA.DEPTS, A = window.DATA.ACTIVITY;
  const actIcon = { scan: "scan", sign: "gavel", engine: "cpu", owner: "users", verify: "check_circle" };
  const whoTone = { system: "ink", human: "gold", agent: "engine" };
  return (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Coordinator" title="Program"
        sub="The whole program at a glance — where you are in the five-phase journey, your exposure burning down, and how each department is doing."
        actions={<Button variant="primary" icon="doc" onClick={() => go("reports")}>Generate council report</Button>} />

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <Tile label="Documents" icon="layers" value={K.documents.toLocaleString()} sub={"≈" + K.pages.toLocaleString() + " pages"} />
        <Tile label="Triaged" icon="check_circle" value={K.triagedPct + "%"} sub="up 14% this month" accent="var(--navy-700)" />
        <Tile label="Open exposure" icon="trend_down" value={moneyK(K.exposureMid)} sub={"down from " + moneyK(271000)} accent="var(--green-600)" />
        <Tile label="High-risk remaining" icon="alert" value={K.highRisk} sub="forms, maps, scans" accent="var(--red-600)" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", marginBottom: 20, alignItems: "start" }}>
        <div className="card">
          <div className="card-hd"><div><span className="t-title">Exposure burn-down</span><div className="faint t-xs">Open remediation $ over time · the emotional core of the program</div></div><span className="badge badge-green"><Icon name="trend_down" size={13} /> on track</span></div>
          <div className="card-bd"><BurndownChart /><div className="row gap-16" style={{ marginTop: 8, justifyContent: "center" }}><span className="row gap-6 t-xs muted"><span style={{ width: 16, height: 3, background: "var(--navy-600)", borderRadius: 2 }} /> Actual</span><span className="row gap-6 t-xs muted"><span style={{ width: 16, height: 0, borderTop: "2.5px dashed var(--green-500)" }} /> Projected with accepted recommendations</span></div></div>
        </div>

        <div className="card">
          <div className="card-hd"><span className="t-title">Phase checklist</span></div>
          <div className="card-bd stack gap-10">
            {P.map(p => (
              <div key={p.key} className="row gap-12">
                <span className="ph-ico" style={p.state === "done" ? { background: "var(--green-600)", color: "#fff", borderColor: "var(--green-600)" } : p.state === "cur" ? { background: "var(--navy-800)", color: "#fff", borderColor: "var(--navy-800)" } : {}}>{p.state === "done" ? <Icon name="check" size={13} /> : p.n}</span>
                <div className="grow">
                  <div className="row between"><span style={{ fontSize: 13.5, fontWeight: 650 }}>{p.name}</span><span className="faint t-xs t-num">{p.pct}%</span></div>
                  <ProgressBar value={p.pct} tone={p.state === "done" ? "green" : ""} thin />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", alignItems: "start" }}>
        <div className="card">
          <div className="card-hd"><span className="t-title">Department scorecards</span><Button variant="ghost" size="sm" iconRight="arrow_right" onClick={() => go("settings")}>Manage owners</Button></div>
          <div className="card-bd" style={{ padding: 0 }}>
            {D.slice(0, 8).map((d, i) => (
              <div key={d.name} className="row gap-14" style={{ padding: "12px 18px", borderBottom: i < 7 ? "1px solid var(--border-subtle)" : "none" }}>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row gap-8" style={{ marginBottom: 5 }}><span style={{ fontSize: 14, fontWeight: 650 }}>{d.name}</span><span className="badge badge-neutral">{d.source}</span></div>
                  <div className="row gap-10"><ProgressBar value={d.progress} tone={d.progress >= 60 ? "green" : d.progress === 0 ? "" : "gold"} thin /></div>
                </div>
                <div className="stack" style={{ gap: 1, width: 130, flexShrink: 0 }}>
                  {d.owner ? <span className="row gap-6"><Avatar name={d.owner} size="sm" /><span className="t-xs" style={{ fontWeight: 600 }}>{d.owner.split(" ")[0]} {d.owner.split(" ")[1][0]}.</span></span> : <span className="badge badge-amber"><Icon name="alert" size={12} /> Unassigned</span>}
                  <span className="faint t-xs">{d.docs} docs · {d.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-hd"><span className="t-title">Activity</span><span className="badge badge-green"><span className="dot" style={{ background: "var(--green-500)" }} /> live</span></div>
          <div className="card-bd stack" style={{ gap: 0 }}>
            {A.map((a, i) => (
              <div key={i} className="row gap-11" style={{ padding: "11px 0", borderBottom: i < A.length - 1 ? "1px solid var(--border-subtle)" : "none", alignItems: "flex-start" }}>
                <span className="av av-sm" style={{ background: "var(--" + whoTone[a.who] + "-" + (a.who === "system" ? "100" : "100") + ")", color: "var(--" + whoTone[a.who] + "-700)", marginTop: 1 }}><Icon name={actIcon[a.icon]} size={13} /></span>
                <div className="grow"><div style={{ fontSize: 13, lineHeight: 1.4 }}>{a.text}</div><div className="faint t-xs" style={{ marginTop: 2 }}>{a.ts}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Program, BurndownChart });
