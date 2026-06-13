/* ATTEST — app shell: logo, sidebar, topbar */

function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 2.5 34 8v10.2c0 8.7-5.9 15-14 18.3C11.9 33.2 6 26.9 6 18.2V8l14-5.5Z" fill="var(--navy-800)" stroke="var(--gold-500)" strokeWidth="1.6"/>
      <path d="M13.6 19.8l4.4 4.4 8.6-9" stroke="var(--gold-400)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

const NAV = [
  { section: null, items: [
    { key: "home", label: "Home", icon: "home" },
    { key: "program", label: "Program", icon: "bar" },
  ]},
  { section: "Decide", items: [
    { key: "recommendations", label: "Recommendations", icon: "sparkle", count: 4, alert: true },
    { key: "inventory", label: "Inventory", icon: "table" },
    { key: "signoffs", label: "Sign-offs", icon: "gavel", count: 3 },
    { key: "review", label: "Review queues", icon: "list_checks", count: 8 },
  ]},
  { section: "Do the work", items: [
    { key: "work", label: "Work queues", icon: "inbox" },
    { key: "remediation", label: "Remediation", icon: "wrench" },
  ]},
  { section: "Govern", items: [
    { key: "monitoring", label: "Monitoring", icon: "radar", count: 37 },
    { key: "reports", label: "Reports", icon: "doc" },
  ]},
];

// Solo mode collapses the role-segmented queues into one unified list.
const NAV_SOLO = [
  { section: null, items: [
    { key: "home", label: "Home", icon: "home" },
    { key: "program", label: "Program", icon: "bar" },
  ]},
  { section: "Your work", items: [
    { key: "recommendations", label: "To decide", icon: "sparkle", count: 4, alert: true },
    { key: "inventory", label: "Inventory", icon: "table" },
    { key: "remediation", label: "To fix", icon: "wrench" },
    { key: "monitoring", label: "Monitoring", icon: "radar", count: 37 },
  ]},
  { section: "Govern", items: [
    { key: "reports", label: "Reports", icon: "doc" },
  ]},
];

function Sidebar({ route, go, entity, mode, multiEntity }) {
  const nav = mode === "solo" ? NAV_SOLO : NAV;
  const items = [...nav];
  if (multiEntity) items.splice(1, 0, { section: "Portfolio", items: [{ key: "rollup", label: "All entities", icon: "layers" }] });
  return (
    <nav className="sidebar" aria-label="Primary">
      <div className="sidebar-brand">
        <Logo />
        <div className="stack" style={{ gap: 1 }}>
          <span className="brand-name">Attest</span>
          <span className="brand-sub">{mode === "solo" ? "Solo mode" : "ADA Title II"}</span>
        </div>
      </div>

      <div className="nav">
        {items.map((grp, gi) => (
          <div key={gi}>
            {grp.section && <div className="nav-section">{grp.section}</div>}
            {grp.items.map(it => (
              <button key={it.key} className={"nav-item" + (route === it.key ? " active" : "")} onClick={() => go(it.key)} aria-current={route === it.key ? "page" : undefined}>
                <Icon name={it.icon} size={18} className="nav-ico" />
                <span>{it.label}</span>
                {it.count != null && <span className={"count" + (it.alert ? " alert" : "")}>{it.count}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="sidebar-foot stack" style={{ gap: 1 }}>
        <button className={"nav-item" + (route === "billing" ? " active" : "")} onClick={() => go("billing")}>
          <Icon name="award" size={18} className="nav-ico" />
          <span>Plans &amp; billing</span>
        </button>
        <button className={"nav-item" + (route === "settings" ? " active" : "")} onClick={() => go("settings")}>
          <Icon name="settings" size={18} className="nav-ico" />
          <span>Settings</span>
        </button>
      </div>
    </nav>
  );
}

const ROLE_LIST = ["coordinator", "counsel", "web", "owner", "viewer"];

function Topbar({ crumb, user, mode, onCycleRole, onLogout, onSwitchEntity, onStaff, go, daysLeft, entity, entities, onPickEntity }) {
  const [openRole, setOpenRole] = useState(false);
  const [openBell, setOpenBell] = useState(false);
  const [openEnt, setOpenEnt] = useState(false);
  const [notes, setNotes] = useState(window.DATA.NOTIFICATIONS);
  const unread = notes.filter(n => n.unread).length;
  return (
    <header className="topbar">
      {/* Entity switcher */}
      <div style={{ position: "relative" }}>
        <button className="role-switch" onClick={() => setOpenEnt(v => !v)} aria-haspopup="menu" aria-expanded={openEnt} style={{ paddingLeft: 6 }}>
          <span className="entity-seal" style={{ width: 26, height: 26, fontSize: 11 }}>{entity.seal}</span>
          <span className="stack" style={{ gap: 0, lineHeight: 1.15, textAlign: "left", maxWidth: 150 }}>
            <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{entity.short}</span>
            <span className="faint" style={{ fontSize: 11 }}>Workspace</span>
          </span>
          <Icon name="chevron_down" size={15} style={{ color: "var(--text-tertiary)" }} />
        </button>
        {openEnt && (
          <React.Fragment>
            <div style={{ position: "fixed", inset: 0, zIndex: 40 }} onClick={() => setOpenEnt(false)} />
            <div className="card" style={{ position: "absolute", left: 0, top: "calc(100% + 8px)", width: 300, zIndex: 41, boxShadow: "var(--shadow-lg)", padding: 6 }}>
              <div className="t-label" style={{ padding: "8px 10px 4px" }}>Switch entity</div>
              {(entities || []).map(e => (
                <button key={e.id} className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 8 }} onClick={() => { onPickEntity && onPickEntity(e); setOpenEnt(false); }}>
                  <span className="entity-seal" style={{ width: 26, height: 26, fontSize: 11, background: "var(--navy-100)", color: "var(--navy-700)" }}>{e.seal}</span>
                  <span className="stack" style={{ gap: 0, textAlign: "left", minWidth: 0 }}><span style={{ fontSize: 13, fontWeight: 650, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.short || e.name}</span><span className="faint" style={{ fontSize: 11 }}>{e.role || "Member"}</span></span>
                  {entity.seal === e.seal && <Icon name="check" size={16} style={{ marginLeft: "auto", color: "var(--green-600)" }} />}
                </button>
              ))}
              <div style={{ height: 1, background: "var(--border-subtle)", margin: "6px 4px" }} />
              <button className="nav-item" style={{ color: "var(--navy-700)", borderRadius: 8 }} onClick={() => { setOpenEnt(false); go("rollup"); }}><Icon name="layers" size={18} /><span style={{ fontWeight: 600 }}>Portfolio rollup</span></button>
              <button className="nav-item" style={{ color: "var(--text-secondary)", borderRadius: 8 }} onClick={() => { setOpenEnt(false); onSwitchEntity(); }}><Icon name="plus" size={18} /><span>Add / claim another entity</span></button>
            </div>
          </React.Fragment>
        )}
      </div>

      <div className="crumb" style={{ marginLeft: 4 }}>{crumb}</div>
      <div className="grow" />
      <div className="searchbox" style={{ maxWidth: 240 }}>
        <Icon name="search" size={16} />
        <input placeholder="Search…" aria-label="Search" />
      </div>
      <div className="badge badge-navy" title="Days until compliance deadline" style={{ padding: "5px 11px" }}>
        <Icon name="clock" size={14} />
        <span className="t-num">{daysLeft}</span> days
      </div>

      {/* Bell + notification center */}
      <div style={{ position: "relative" }}>
        <button className="icon-btn" aria-label={"Notifications" + (unread ? " (" + unread + " unread)" : "")} onClick={() => setOpenBell(v => !v)} style={{ position: "relative" }}>
          <Icon name="bell" />
          {unread > 0 && <span style={{ position: "absolute", top: 4, right: 4, minWidth: 15, height: 15, borderRadius: 99, background: "var(--gold-500)", color: "var(--navy-900)", fontSize: 9.5, fontWeight: 800, display: "grid", placeItems: "center", padding: "0 3px" }}>{unread}</span>}
        </button>
        {openBell && <NotificationPanel items={notes} onClose={() => setOpenBell(false)} onReadAll={() => setNotes(ns => ns.map(n => ({ ...n, unread: false })))} onGo={(r) => { setOpenBell(false); go(r); }} />}
      </div>

      {/* User menu */}
      <div style={{ position: "relative" }}>
        <button className="role-switch" onClick={() => setOpenRole(v => !v)} aria-haspopup="menu" aria-expanded={openRole}>
          <Avatar name={user.name} initials={user.initials} color={user.color} size="sm" />
          <span className="stack" style={{ gap: 0, lineHeight: 1.2, textAlign: "left" }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{user.name}</span>
            <span className="faint" style={{ fontSize: 11 }}>{mode === "solo" ? "Solo operator" : user.role}</span>
          </span>
          <Icon name="chevron_down" size={15} style={{ color: "var(--text-tertiary)" }} />
        </button>
        {openRole && (
          <React.Fragment>
            <div style={{ position: "fixed", inset: 0, zIndex: 40 }} onClick={() => setOpenRole(false)} />
            <div className="card" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 290, zIndex: 41, boxShadow: "var(--shadow-lg)", padding: 6 }}>
              <div style={{ padding: "8px 10px 8px" }}><div className="row gap-10"><Avatar name={user.name} initials={user.initials} color={user.color} size="md" /><div className="stack" style={{ gap: 0, minWidth: 0 }}><span style={{ fontSize: 13.5, fontWeight: 700 }}>{user.name}</span><span className="faint t-xs" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</span></div></div></div>
              <div style={{ height: 1, background: "var(--border-subtle)", margin: "2px 4px 6px" }} />
              <button className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 8 }} onClick={() => { setOpenRole(false); go("settings"); }}><Icon name="user" size={18} /><span>Profile &amp; settings</span></button>
              <button className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 8 }} onClick={() => { setOpenRole(false); onSwitchEntity(); }}><Icon name="building" size={18} /><span>Switch entity</span></button>
              <button className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 8 }} onClick={() => { setOpenRole(false); go("security"); }}><Icon name="info" size={18} /><span>Help &amp; trust center</span></button>
              <button className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 8 }} onClick={() => { setOpenRole(false); onStaff && onStaff(); }}><Icon name="shield" size={18} /><span>Staff console</span><span className="badge badge-neutral" style={{ marginLeft: "auto", fontSize: 10 }}>Demo</span></button>

              {/* Clearly-labeled demo persona toggle — not access control */}
              <div style={{ margin: "8px 4px 4px", padding: "8px 8px 4px", background: "var(--amber-50)", border: "1px dashed var(--amber-border)", borderRadius: 8 }}>
                <div className="row gap-6" style={{ padding: "0 4px 6px" }}><Icon name="eye" size={13} style={{ color: "var(--amber-700)" }} /><span className="t-xs" style={{ fontWeight: 700, color: "var(--amber-700)" }}>DEMO ONLY · preview as persona</span></div>
                <p className="t-xs faint" style={{ padding: "0 4px 6px", lineHeight: 1.4 }}>Not real access control — switches which role’s view you’re previewing.</p>
                {ROLE_LIST.map(rk => {
                  const u = window.DATA.USERS[rk];
                  return (
                    <button key={rk} className="nav-item" style={{ color: "var(--text-primary)", borderRadius: 6, padding: "6px 8px" }} onClick={() => { onCycleRole(rk); setOpenRole(false); }}>
                      <Avatar name={u.name} initials={u.initials} color={u.color} size="sm" />
                      <span className="stack" style={{ gap: 0, textAlign: "left" }}><span style={{ fontSize: 12.5, fontWeight: 600 }}>{u.name}</span><span className="faint" style={{ fontSize: 10.5 }}>{u.role}</span></span>
                      {user.roleKey === rk && <Icon name="check" size={15} style={{ marginLeft: "auto", color: "var(--green-600)" }} />}
                    </button>
                  );
                })}
              </div>

              <div style={{ height: 1, background: "var(--border-subtle)", margin: "6px 4px" }} />
              <button className="nav-item" style={{ color: "var(--red-600)", borderRadius: 8 }} onClick={() => { setOpenRole(false); onLogout(); }}>
                <Icon name="power" size={18} style={{ color: "var(--red-600)" }} />
                <span style={{ fontWeight: 650 }}>Sign out</span>
              </button>
            </div>
          </React.Fragment>
        )}
      </div>
    </header>
  );
}

Object.assign(window, { Logo, Sidebar, Topbar, NAV, NAV_SOLO, ROLE_LIST });
