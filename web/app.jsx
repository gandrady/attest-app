/* ATTEST — App root: marketing + self-serve funnel + multi-tenant shell */
const { useState: useS, useEffect: useE } = React;

const CRUMBS = {
  home: "Home", program: "Program", recommendations: "Recommendations", inventory: "Inventory",
  signoffs: "Sign-offs", review: "Review queues", work: "Work queues", remediation: "Remediation",
  monitoring: "Monitoring", reports: "Reports", settings: "Settings", billing: "Plans & billing", rollup: "Portfolio",
};
const HOME_ROUTE = { coordinator: "home", counsel: "signoffs", web: "remediation", owner: "work", viewer: "reports" };

// Entities this user is a member of (for the switcher + multi-entity rollup)
const MY_ENTITIES = [
  { id: "tn-nashville", seal: "MN", short: "Metro Nashville", name: "Metro Nashville–Davidson County", role: "ADA Coordinator" },
  { id: "tn-murfreesboro", seal: "MB", short: "Murfreesboro", name: "City of Murfreesboro", role: "Consultant" },
  { id: "tn-wcs", seal: "WC", short: "Williamson Schools", name: "Williamson County Schools", role: "Consultant" },
];

// Map an /api/auth/me payload onto the demo data shapes the screens expect.
function applySession(me) {
  if (!me || !me.authenticated) return;
  const ent = me.entity, u = me.user;
  const initials = (u.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const sealInitials = (ent.short || ent.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const TYPE_LABELS = { municipality: "City / town / village", county: "County", consolidated: "Consolidated city-county", township: "Township", school_district: "School district", special_district: "Special district", university: "Public college / university", state_agency: "State agency" };
  Object.assign(window.DATA.ENTITY, {
    name: ent.name, short: ent.short, seal: sealInitials,
    type: TYPE_LABELS[ent.type] || ent.type, state: ent.state,
    tier: ent.tier === "50k_plus" ? "50,000+" : "Under 50,000",
    deadline: new Date(ent.deadlineISO + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    deadlineISO: ent.deadlineISO,
  });
  // The signed-in human is the coordinator persona; demo personas remain for the labeled demo toggle.
  Object.assign(window.DATA.USERS.coordinator, { name: u.name, initials, role: u.title || "ADA / Title II Coordinator", email: u.email });
}

function App() {
  const [phase, setPhase] = useS("boot");
  const [authed, setAuthed] = useS(false);

  useE(() => {
    window.API.me()
      .then((me) => {
        if (me && me.authenticated) { applySession(me); setAuthed(true); setPhase("app"); }
        else setPhase("landing");
      })
      .catch(() => setPhase("landing"));
  }, []);
  const [route, setRoute] = useS(() => localStorage.getItem("attest_route") || "home");
  const [roleKey, setRoleKey] = useS(() => localStorage.getItem("attest_role") || "coordinator");
  const [mode, setMode] = useS(() => localStorage.getItem("attest_mode") || "team");
  const [plan, setPlan] = useS(() => localStorage.getItem("attest_plan") || "standard");
  const [selEntity, setSelEntity] = useS(null);     // entity being signed-up/scanned
  const [signupEmail, setSignupEmail] = useS("");
  const user = window.DATA.USERS[roleKey];
  const entity = window.DATA.ENTITY;
  const days = daysTo(entity.deadlineISO);

  useE(() => { localStorage.setItem("attest_route", route); }, [route]);
  useE(() => { localStorage.setItem("attest_role", roleKey); }, [roleKey]);
  useE(() => { localStorage.setItem("attest_mode", mode); }, [mode]);
  useE(() => { localStorage.setItem("attest_plan", plan); }, [plan]);
  useE(() => { window.__attestBooted = (phase === "app"); }, [phase]);

  const go = (r) => {
    // In-app routes vs. cross-context targets (trust pages, staff console, marketing)
    if (["security", "accessibility", "legal", "crawler", "plans", "landing", "signin", "entitypick"].includes(r)) { setPhase(r); return; }
    if (r === "app") { setPhase("app"); return; }
    setRoute(r);
    const el = document.querySelector(".content"); if (el) el.scrollTop = 0;
  };
  const enter = () => {
    // After a real login/signup, load the session before entering the shell.
    window.API.me().then((me) => {
      if (me && me.authenticated) { applySession(me); setAuthed(true); setPhase("app"); }
      else setPhase("signin");
    }).catch(() => setPhase("signin"));
  };
  const logout = () => {
    window.API.logout().catch(() => {}).finally(() => { setAuthed(false); setPhase("landing"); });
  };
  const cycleRole = (rk) => { setRoleKey(rk); setRoute(HOME_ROUTE[rk] || "home"); };

  // ---------- Pre-app phases ----------
  if (phase === "boot") return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--canvas)" }}>
      <div className="stack center" style={{ gap: 12, alignItems: "center" }}><Logo size={44} /><span className="muted t-sm">Loading…</span></div>
    </div>
  );
  if (phase === "landing") return <Landing go={go} />;
  if (phase === "security") return <SecurityPage go={go} />;
  if (phase === "accessibility") return <AccessibilityPage go={go} />;
  if (phase === "legal") return <LegalPage go={go} />;
  if (phase === "crawler") return <CrawlerPage go={go} />;
  if (phase === "plans") return (
    <div style={{ background: "var(--canvas)", minHeight: "100vh" }}>
      <MkNav go={go} />
      <div className="page page-wide" style={{ paddingTop: 36 }}>
        <PageHead eyebrow="Pricing" title="Plans for every entity, from a township to a state" sub="Tier-fenced by population and document volume. Card or PO — both self-serve." />
        <Billing plan={"free"} onPlan={() => {}} />
      </div>
      <MkFooter go={go} />
    </div>
  );
  if (phase === "signin") return <SignIn onSignIn={enter} onSignUp={() => setPhase("signup")} onReset={() => setPhase("reset")} onInvite={() => setPhase("acceptinvite")} />;
  if (phase === "signup") return <SignUp onAccount={enter} onBack={() => setPhase("signin")} />;
  if (phase === "reset") return <ResetPassword onBack={() => setPhase("signin")} />;
  if (phase === "acceptinvite") return <AcceptInvite onAccept={() => { setRoleKey("counsel"); setRoute("signoffs"); enter(); }} />;
  if (phase === "entitypick") return <EntityPicker onPick={(ent) => { if (ent.claim === "claimed" || ent.existing) { enter(); } else { setSelEntity(ent); setPhase("scanrequest"); } }} onBack={() => setPhase("signup")} />;
  if (phase === "scanrequest") return <ScanRequest entity={selEntity} onBack={() => setPhase("entitypick")} onSubmit={() => setPhase("scanstatus")} onDemo={() => setPhase("scanning")} />;
  if (phase === "scanstatus") return <ScanStatus entity={selEntity} onReady={() => setPhase("reveal")} onClose={() => setPhase("reveal")} />;
  if (phase === "scanning") return <ScanProgress onDone={() => setPhase("reveal")} />;
  if (phase === "reveal") return <ExposureReveal entity={selEntity} onEnter={enter} onClaim={() => setPhase("claim")} />;
  if (phase === "claim") return <ClaimVerify entity={selEntity} email={signupEmail} onVerified={() => setPhase("firstrun")} onPending={() => setPhase("claimpending")} onBack={() => setPhase("reveal")} />;
  if (phase === "claimpending") return <ClaimPending entity={selEntity} onContinue={() => { setPlan("free"); enter(); }} />;
  if (phase === "firstrun") return <FirstRun entity={selEntity} onMode={setMode} onDone={() => { setPlan("free"); enter(); }} />;
  if (phase === "admin") return <AdminConsole onExit={() => setPhase("app")} />;

  // ---------- In-app shell ----------
  const screens = {
    home: <Home user={user} go={go} mode={mode} />,
    program: <Program go={go} />,
    recommendations: <Recommendations user={user} mode={mode} />,
    inventory: <Inventory user={user} />,
    signoffs: <Signoffs user={user} mode={mode} />,
    review: <ReviewQueues />,
    work: <WorkQueues user={user} />,
    remediation: <Remediation user={user} />,
    monitoring: <Monitoring user={user} />,
    reports: <Reports go={go} />,
    settings: <Settings user={user} mode={mode} onMode={setMode} />,
    billing: <Billing plan={plan} onPlan={setPlan} standalone go={go} />,
    rollup: <Rollup onOpenEntity={() => { setRoute("home"); }} />,
  };

  return (
    <div className="app">
      <Sidebar route={route} go={go} entity={entity} mode={mode} multiEntity={true} />
      <div className="main">
        <Topbar
          crumb={<span className="crumb">{CRUMBS[route]}</span>}
          user={user} mode={mode} onCycleRole={cycleRole} onLogout={logout}
          onSwitchEntity={() => setPhase("entitypick")} onStaff={() => setPhase("admin")}
          go={go} daysLeft={days} entity={entity} entities={MY_ENTITIES}
          onPickEntity={() => { setRoute("home"); }} />
        <main className="content" id="main">{screens[route] || screens.home}</main>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
