/* ATTEST — shared UI components */
const { useState, useEffect, useRef } = React;

/* ---------- Button ---------- */
function Button({ variant = "secondary", size, icon, iconRight, children, className = "", ...rest }) {
  const cls = ["btn", "btn-" + variant, size ? "btn-" + size : "", className].filter(Boolean).join(" ");
  return (
    <button className={cls} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconRight && <Icon name={iconRight} />}
    </button>
  );
}

/* ---------- Badge ---------- */
function Badge({ tone = "neutral", icon, dot, children }) {
  return (
    <span className={"badge badge-" + tone}>
      {dot && <span className="badge-dot" style={{ background: "currentColor" }} />}
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

/* ---------- Risk pill (dot + label, never color-only) ---------- */
const RISK = {
  high: { c: "var(--risk-high-dot)", label: "High" },
  med: { c: "var(--risk-med-dot)", label: "Medium" },
  low: { c: "var(--risk-low-dot)", label: "Low" },
};
function RiskPill({ tier, score }) {
  const r = RISK[tier] || RISK.low;
  return (
    <span className="riskpill">
      <span className="badge-dot" style={{ background: r.c }} />
      <span>{r.label}</span>
      {score != null && <span className="faint t-num" style={{ fontSize: 12 }}>{score}</span>}
    </span>
  );
}

/* ---------- Confidence band (high/med/low, no false precision) ---------- */
/* (A broken earlier implementation was removed; ConfBars below is canonical.) */
/* simpler reliable confidence bars */
function ConfBars({ level, label = true }) {
  const n = level === "high" ? 3 : level === "med" ? 2 : 1;
  const cls = level === "high" ? "conf-high" : level === "med" ? "conf-med" : "conf-low";
  const txt = level === "high" ? "High confidence" : level === "med" ? "Medium confidence" : "Low confidence";
  return (
    <span className={"conf " + cls} title={txt}>
      <span className="conf-bars" aria-hidden="true">
        {[0, 1, 2].map(i => <i key={i} className={i < n ? "on" : ""} style={{ height: [5, 8.5, 12][i] }} />)}
      </span>
      {label && <span>{txt}</span>}
    </span>
  );
}

/* ---------- Engine tag (machine-proposed marker) ---------- */
function EngineTag({ agent, children }) {
  return (
    <span className="engine-tag">
      <Icon name="cpu" size={13} />
      {children || (agent ? agent : "Engine proposed")}
    </span>
  );
}

/* ---------- Signer chip (human-decided) ---------- */
function SignerChip({ name, role, initials, color, ts }) {
  return (
    <span className="signer">
      <span className="av av-sm" style={{ background: color || "var(--gold-600)" }}>{initials}</span>
      <span className="stack" style={{ gap: 0, lineHeight: 1.25 }}>
        <span style={{ fontSize: 12.5, fontWeight: 700 }}>{name}</span>
        <span className="faint" style={{ fontSize: 11 }}>{role}{ts ? " · " + ts : ""}</span>
      </span>
    </span>
  );
}

/* ---------- Estimate mark (honest uncertainty) ---------- */
function Est({ value, estimated, suffix = "" }) {
  if (!estimated) return <span className="t-num">{value}{suffix}</span>;
  return (
    <span className="est-mark" title="Estimated — not yet measured">
      <span style={{ fontWeight: 700 }}>≈</span>
      <span className="t-num">{value}{suffix}</span>
    </span>
  );
}

/* ---------- Avatar ---------- */
function Avatar({ name, initials, color, size = "md" }) {
  const ini = initials || (name ? name.split(" ").map(w => w[0]).slice(0, 2).join("") : "?");
  return <span className={"av av-" + size} style={{ background: color || "var(--navy-600)" }} title={name}>{ini}</span>;
}

/* ---------- Ext icon ---------- */
function ExtIcon({ ext }) {
  const map = { pdf: "ext-pdf", docx: "ext-doc", doc: "ext-doc", xlsx: "ext-xls", xls: "ext-xls", pptx: "ext-ppt", ppt: "ext-ppt", html: "ext-html" };
  const lbl = (ext || "?").toUpperCase().slice(0, 4);
  return <span className={"ext " + (map[ext] || "ext-other")}>{lbl}</span>;
}

/* ---------- Tile (KPI) ---------- */
function Tile({ label, icon, value, sub, accent, children }) {
  return (
    <div className="tile">
      <div className="tile-label">{icon && <Icon name={icon} size={15} />}{label}</div>
      <div className="tile-value" style={accent ? { color: accent } : null}>{value}</div>
      {sub && <div className="tile-sub">{sub}</div>}
      {children}
    </div>
  );
}

/* ---------- Progress bar ---------- */
function ProgressBar({ value, tone = "", thin }) {
  return <div className={"bar " + tone + (thin ? " thin" : "")}><i style={{ width: Math.max(0, Math.min(100, value)) + "%" }} /></div>;
}

/* ---------- Toggle / switch ---------- */
function Switch({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)} />
  );
}

/* ---------- Segmented control ---------- */
function Segmented({ value, onChange, options }) {
  return (
    <div className="segmented" role="tablist">
      {options.map(o => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? "on" : ""} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/* ---------- Drawer ---------- */
function Drawer({ open, onClose, title, subtitle, children, footer, width }) {
  useEffect(() => {
    if (!open) return;
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);
  if (!open) return null;
  return (
    <React.Fragment>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" style={width ? { width } : null} role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer-hd">
          <div className="stack" style={{ gap: 3, minWidth: 0 }}>
            {subtitle && <div className="t-label">{subtitle}</div>}
            <div className="t-h3" style={{ overflowWrap: "anywhere" }}>{title}</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="drawer-bd">{children}</div>
        {footer && <div className="drawer-ft">{footer}</div>}
      </aside>
    </React.Fragment>
  );
}

/* ---------- Modal ---------- */
function Modal({ open, onClose, title, eyebrow, children, footer, width }) {
  useEffect(() => {
    if (!open) return;
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);
  if (!open) return null;
  return (
    <React.Fragment>
      <div className="scrim" onClick={onClose} />
      <div className="modal" onClick={e => { if (e.target.className === "modal") onClose(); }}>
        <div className="modal-box" style={width ? { maxWidth: width } : null} role="dialog" aria-modal="true" aria-label={title}>
          <div className="modal-hd">
            <div className="row between gap-12">
              <div className="stack" style={{ gap: 4 }}>
                {eyebrow && <div className="t-label">{eyebrow}</div>}
                <div className="t-h2">{title}</div>
              </div>
              <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
            </div>
          </div>
          <div className="modal-bd">{children}</div>
          {footer && <div className="modal-ft">{footer}</div>}
        </div>
      </div>
    </React.Fragment>
  );
}

/* ---------- Callout ---------- */
function Callout({ tone = "navy", icon = "info", children }) {
  return <div className={"callout callout-" + tone}><Icon name={icon} size={18} />{<div>{children}</div>}</div>;
}

/* ---------- Page header ---------- */
function PageHead({ eyebrow, title, sub, actions }) {
  return (
    <div className="page-head">
      <div className="stack" style={{ gap: 6, minWidth: 0 }}>
        {eyebrow && <div className="t-label">{eyebrow}</div>}
        <h1 className="t-h1">{title}</h1>
        {sub && <p className="muted t-body" style={{ maxWidth: 720 }}>{sub}</p>}
      </div>
      {actions && <div className="row gap-10" style={{ flexShrink: 0 }}>{actions}</div>}
    </div>
  );
}

/* ---------- Money helper ---------- */
function money(n, opts = {}) {
  const abs = Math.abs(n);
  const s = "$" + abs.toLocaleString("en-US", { maximumFractionDigits: opts.cents ? 2 : 0, minimumFractionDigits: opts.cents ? 2 : 0 });
  return n < 0 ? "−" + s : s;
}
function moneyK(n) { return "$" + Math.round(n / 1000) + "K"; }

Object.assign(window, {
  Button, Badge, RiskPill, Confidence: ConfBars, ConfBars, EngineTag, SignerChip, Est, Avatar, ExtIcon,
  Tile, ProgressBar, Switch, Segmented, Drawer, Modal, Callout, PageHead, money, moneyK, RISK,
});
