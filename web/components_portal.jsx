/* ATTEST — portal components: plan gate, empty state, capacity declaration,
   notification panel, funnel stepper, verify ladder bits */
const { useState: useSt } = React;

/* ---------- Funnel stepper (Land → Pick → Scan → Reveal → Claim → Set up → Pay) ---------- */
function FunnelStepper({ step, steps }) {
  const list = steps || ["Find entity", "Scan", "Reveal", "Claim", "Set up"];
  return (
    <div className="row gap-8 wrap" role="list" aria-label="Sign-up progress">
      {list.map((s, i) => (
        <div key={s} className="row gap-8" role="listitem">
          <span className="ph-ico" style={{ width: 22, height: 22, fontSize: 11, ...(i < step ? { background: "var(--green-600)", color: "#fff", borderColor: "var(--green-600)" } : i === step ? { background: "var(--navy-800)", color: "#fff", borderColor: "var(--navy-800)" } : {}) }}>{i < step ? <Icon name="check" size={12} /> : i + 1}</span>
          <span className="t-sm" style={{ fontWeight: i === step ? 700 : 500, whiteSpace: "nowrap", color: i <= step ? "var(--text-primary)" : "var(--text-tertiary)" }}>{s}</span>
          {i < list.length - 1 && <span style={{ width: 18, height: 1, background: "var(--border-default)" }} />}
        </div>
      ))}
    </div>
  );
}

/* ---------- Plan gate: render disabled controls with a tooltip naming the unlocking plan ---------- */
function PlanGate({ plan, need, currentPlan, children, label, inline }) {
  const rank = window.DATA.PLAN_RANK;
  const locked = (rank[currentPlan] ?? 0) < (rank[need] ?? 99);
  if (!locked) return children;
  const planName = (window.DATA.PLANS.find(p => p.key === need) || {}).name || need;
  return (
    <span className={"plan-gate" + (inline ? " inline" : "")} title={(label || "Available on") + " " + planName}>
      <span className="plan-gate-inner" aria-disabled="true">{children}</span>
      <span className="plan-lock"><Icon name="lock" size={12} /> {planName}</span>
    </span>
  );
}

/* ---------- Empty / zero state ---------- */
function EmptyState({ icon = "layers", title, body, action, tone = "navy" }) {
  return (
    <div className="card card-bd center" style={{ padding: "44px 32px" }}>
      <div className="av" style={{ width: 52, height: 52, borderRadius: 13, background: "var(--" + tone + "-50)", color: "var(--" + tone + "-700)", margin: "0 auto 14px" }}><Icon name={icon} size={26} /></div>
      <h3 className="t-h3" style={{ marginBottom: 6 }}>{title}</h3>
      <p className="muted" style={{ maxWidth: 440, margin: "0 auto 16px" }}>{body}</p>
      {action}
    </div>
  );
}

/* ---------- Capacity declaration (Solo mode signature grammar) ---------- */
function CapacityDeclaration({ user, mode, capacity, onCapacity }) {
  // In team mode the role is the capacity; in solo mode the operator declares acting capacity.
  if (mode !== "solo") {
    return (
      <div className="signer" style={{ width: "fit-content" }}>
        <Avatar name={user.name} initials={user.initials} color={user.color} size="sm" />
        <span className="stack" style={{ gap: 0 }}><span style={{ fontSize: 13, fontWeight: 700 }}>{user.name}</span><span className="faint t-xs">{user.role} · signing now</span></span>
      </div>
    );
  }
  return (
    <div className="card" style={{ background: "var(--gold-50)", borderColor: "var(--gold-200)", padding: 14 }}>
      <div className="row gap-8" style={{ marginBottom: 8 }}><Icon name="user" size={15} style={{ color: "var(--gold-700)" }} /><span className="t-label" style={{ color: "var(--gold-700)" }}>Signing capacity (recorded)</span></div>
      <div className="row gap-10 wrap" style={{ alignItems: "center" }}>
        <Avatar name={user.name} initials={user.initials} color={user.color} size="sm" />
        <span style={{ fontWeight: 700, fontSize: 13.5 }}>{user.name}</span>
        <span className="faint">—</span>
        <select className="select" style={{ width: "auto", padding: "6px 30px 6px 10px", fontSize: 13 }} value={capacity} onChange={e => onCapacity(e.target.value)} aria-label="Acting capacity">
          <option>Town Clerk, acting as ADA/Title II Coordinator</option>
          <option>City Administrator, acting as ADA/Title II Coordinator</option>
          <option>County Clerk, acting as ADA/Title II Coordinator</option>
          <option>Records Officer, acting as ADA/Title II Coordinator</option>
        </select>
      </div>
      <p className="faint t-xs" style={{ marginTop: 8 }}>Solo mode keeps the accountable signature — only the org chart collapses. This produces the same audit record a team would.</p>
    </div>
  );
}

/* ---------- Notification panel (behind the bell) ---------- */
function NotificationPanel({ items, onClose, onGo, onReadAll }) {
  const toneCol = t => "var(--" + (t === "engine" ? "engine" : t) + "-";
  return (
    <React.Fragment>
      <div style={{ position: "fixed", inset: 0, zIndex: 40 }} onClick={onClose} />
      <div className="card" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 360, zIndex: 41, boxShadow: "var(--shadow-lg)", padding: 0, overflow: "hidden" }}>
        <div className="card-hd" style={{ padding: "12px 16px" }}><span className="t-title">Notifications</span><button className="btn btn-ghost btn-sm" onClick={onReadAll}>Mark all read</button></div>
        <div style={{ maxHeight: 380, overflow: "auto" }}>
          {items.map((n, i) => (
            <button key={n.id} className="row gap-11" onClick={() => onGo(n.route)} style={{ width: "100%", textAlign: "left", border: "none", background: n.unread ? "var(--navy-50)" : "var(--paper)", padding: "12px 16px", borderBottom: i < items.length - 1 ? "1px solid var(--border-subtle)" : "none", alignItems: "flex-start", cursor: "pointer" }}>
              <span className="av av-sm" style={{ background: toneCol(n.tone) + "100)", color: toneCol(n.tone) + "700)", marginTop: 1, flexShrink: 0 }}><Icon name={n.icon} size={13} /></span>
              <span className="stack grow" style={{ gap: 2, minWidth: 0 }}>
                <span className="row gap-6" style={{ minWidth: 0 }}><span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.title}</span>{n.unread && <span className="badge-dot" style={{ background: "var(--navy-500)", flexShrink: 0 }} />}</span>
                <span className="t-xs muted" style={{ lineHeight: 1.45 }}>{n.body}</span>
                <span className="faint t-xs">{n.ts}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="card-bd" style={{ padding: 10, background: "var(--ink-50)", textAlign: "center" }}><button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button></div>
      </div>
    </React.Fragment>
  );
}

/* ---------- Status pill for rollup / scan jobs ---------- */
function StatusPill({ status }) {
  const m = {
    ahead: { t: "Ahead", tone: "green" }, on_track: { t: "On track", tone: "green" },
    behind: { t: "Behind", tone: "amber" }, at_risk: { t: "At risk", tone: "red" },
    done: { t: "Complete", tone: "green" }, crawling: { t: "Crawling", tone: "navy" },
    queued: { t: "Queued", tone: "neutral" }, claim_pending: { t: "Claim pending", tone: "amber" },
    active: { t: "Active", tone: "green" },
  }[status] || { t: status, tone: "neutral" };
  return <span className={"badge badge-" + m.tone}>{m.tone === "green" && status !== "active" ? <Icon name="check" size={12} /> : null}{m.t}</span>;
}

/* ---------- Claim-status chip for registry ---------- */
function ClaimChip({ claim }) {
  if (claim === "claimed") return <span className="badge badge-green"><Icon name="check" size={12} /> Claimed</span>;
  if (claim === "pending") return <span className="badge badge-amber"><Icon name="clock" size={12} /> Claim pending</span>;
  return <span className="badge badge-neutral">Unclaimed</span>;
}

Object.assign(window, { FunnelStepper, PlanGate, EmptyState, CapacityDeclaration, NotificationPanel, StatusPill, ClaimChip });
