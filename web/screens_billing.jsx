/* ATTEST — Plans & billing (card rail + self-serve quote/PO generator) */
const { useState: useB } = React;

function PlanCard({ plan, current, onChoose }) {
  const isCurrent = current === plan.key;
  return (
    <div className="card" style={{ position: "relative", borderColor: plan.popular ? "var(--navy-600)" : "var(--border-subtle)", boxShadow: plan.popular ? "var(--shadow-md)" : "var(--shadow-xs)" }}>
      {plan.popular && <div className="badge badge-navy" style={{ position: "absolute", top: -11, left: 18, background: "var(--navy-800)", color: "#fff" }}>Most chosen</div>}
      <div className="card-bd">
        <div className="row between" style={{ marginBottom: 4 }}><span className="t-h3">{plan.name}</span>{isCurrent && <span className="badge badge-green">Current</span>}</div>
        <p className="faint t-xs" style={{ marginBottom: 12, minHeight: 30 }}>{plan.who}</p>
        <div className="row gap-4" style={{ alignItems: "baseline", marginBottom: 3 }}><span className="t-h1 t-num">{plan.price}</span><span className="faint t-sm">{plan.priceSub}</span></div>
        <div className="faint t-xs" style={{ marginBottom: 14 }}>{plan.users}</div>
        <Button variant={plan.popular ? "primary" : "secondary"} className="btn-block" disabled={isCurrent} onClick={() => onChoose(plan)}>{isCurrent ? "Current plan" : plan.cta}</Button>
        <div className="stack gap-8" style={{ marginTop: 16 }}>
          {plan.features.map(f => (
            <div key={f} className="row gap-8"><Icon name="check" size={15} style={{ color: "var(--green-600)", flexShrink: 0, marginTop: 1 }} /><span className="t-sm">{f}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- Card checkout ---- */
function CardCheckout({ plan, onClose, onDone }) {
  const [term, setTerm] = useB("monthly");
  const price = parseInt(plan.price.replace(/[^0-9]/g, ""), 10) || 0;
  const annual = Math.round(price * 12 * 0.85);
  return (
    <Modal open={true} onClose={onClose} eyebrow={"Upgrade to " + plan.name} title="Pay by card" width={560}
      footer={<React.Fragment><Button variant="ghost" onClick={onClose}>Cancel</Button><div className="grow" /><Button variant="primary" icon="lock" onClick={onDone}>Pay {term === "annual" ? money(annual) + "/yr" : money(price) + "/mo"}</Button></React.Fragment>}>
      <div className="segmented" style={{ marginBottom: 18 }}>
        <button className={term === "monthly" ? "on" : ""} onClick={() => setTerm("monthly")}>Monthly</button>
        <button className={term === "annual" ? "on" : ""} onClick={() => setTerm("annual")}>Annual · save 15%</button>
      </div>
      <div className="field"><label>Card number</label><input className="input" placeholder="4242 4242 4242 4242" /></div>
      <div className="grid grid-2" style={{ gap: 14 }}><div className="field"><label>Expiry</label><input className="input" placeholder="MM / YY" /></div><div className="field"><label>CVC</label><input className="input" placeholder="123" /></div></div>
      <div className="field"><label>Billing email</label><input className="input" defaultValue="finance@nashville.gov" /></div>
      <div className="kv"><span className="k">{plan.name} · {term}</span><span className="v">{term === "annual" ? money(annual) + "/yr" : money(price) + "/mo"}</span></div>
      <Callout tone="navy" icon="lock">Processed securely (Stripe-style). Cancel anytime. A receipt is emailed for expense reports.</Callout>
    </Modal>
  );
}

/* ---- Quote / PO generator (the rail governments require) ---- */
function QuoteGenerator({ onClose }) {
  const [step, setStep] = useB(0);
  const [plan, setPlan] = useB("standard");
  const [term, setTerm] = useB("annual");
  const P = window.DATA.PLANS.find(p => p.key === plan);
  const price = parseInt(P.price.replace(/[^0-9]/g, ""), 10) || 0;
  const total = term === "annual" ? Math.round(price * 12 * 0.85) : price;
  const foot = step === 0
    ? <React.Fragment><Button variant="ghost" onClick={onClose}>Cancel</Button><div className="grow" /><Button variant="primary" iconRight="arrow_right" onClick={() => setStep(1)}>Generate quote</Button></React.Fragment>
    : step === 1
      ? <React.Fragment><Button variant="ghost" onClick={() => setStep(0)}>Back</Button><div className="grow" /><Button variant="secondary" icon="download">Download quote PDF</Button><Button variant="primary" icon="upload" onClick={() => setStep(2)}>Upload our PO</Button></React.Fragment>
      : <Button variant="primary" onClick={onClose}>Done</Button>;
  return (
    <Modal open={true} onClose={onClose} eyebrow="No human required" title={step === 2 ? "Workspace activated" : "Quote & purchase order"} width={620} footer={foot}>
      {step === 0 && (
        <div>
          <p className="muted t-sm" style={{ marginBottom: 16 }}>Generate a board-ready PDF quote with W-9 and remit-to details, then activate on PO upload — invoice net-30. Finance gets the paper they need; no sales call.</p>
          <div className="field"><label>Plan</label><select className="select" value={plan} onChange={e => setPlan(e.target.value)}>{window.DATA.PLANS.filter(p => p.key !== "free").map(p => <option key={p.key} value={p.key}>{p.name} — {p.price}{p.priceSub}</option>)}</select></div>
          <div className="field"><label>Term</label><div className="segmented"><button className={term === "monthly" ? "on" : ""} onClick={() => setTerm("monthly")}>Monthly</button><button className={term === "annual" ? "on" : ""} onClick={() => setTerm("annual")}>Annual · save 15%</button></div></div>
          <div className="field"><label>Bill-to (entity)</label><input className="input" defaultValue="Metro Nashville–Davidson County" /></div>
          <div className="grid grid-2" style={{ gap: 14 }}><div className="field"><label>Finance contact</label><input className="input" defaultValue="Sam Okafor" /></div><div className="field"><label>Finance email</label><input className="input" defaultValue="finance@nashville.gov" /></div></div>
          <Callout tone="gold" icon="award">Cooperative purchasing available where applicable — e.g. <b>Sourcewell #091523-ATT</b>. We’ll include the vehicle language on your quote.</Callout>
        </div>
      )}
      {step === 1 && (
        <div>
          <div className="card" style={{ borderColor: "var(--border-default)" }}>
            <div style={{ background: "var(--navy-900)", color: "#fff", padding: "18px 22px" }}>
              <div className="row between"><div className="row gap-10"><Logo size={26} /><span style={{ fontWeight: 800, fontSize: 16 }}>Attest, Inc.</span></div><div className="stack" style={{ textAlign: "right", gap: 1 }}><span className="t-label" style={{ color: "var(--navy-300)" }}>Quote</span><span className="mono t-sm">Q-2026-04418</span></div></div>
            </div>
            <div className="card-bd">
              <div className="row between wrap gap-16" style={{ marginBottom: 14 }}>
                <div className="stack" style={{ gap: 2 }}><span className="faint t-xs">Bill to</span><span style={{ fontWeight: 700 }}>Metro Nashville–Davidson County</span><span className="faint t-xs">finance@nashville.gov</span></div>
                <div className="stack" style={{ gap: 2, textAlign: "right" }}><span className="faint t-xs">Valid 30 days · Net-30</span><span className="faint t-xs">Remit: Attest, Inc., EIN 88-1234567</span><span className="faint t-xs">W-9 attached</span></div>
              </div>
              <div className="kv"><span className="k">{P.name} plan · {term}</span><span className="v t-num">{money(total)}{term === "annual" ? "/yr" : "/mo"}</span></div>
              <div className="kv"><span className="k">Cooperative vehicle</span><span className="v">Sourcewell #091523-ATT</span></div>
              <div className="kv"><span className="k">Implementation</span><span className="v">$0 (self-serve)</span></div>
              <div className="row between" style={{ padding: "12px 0 0", fontWeight: 800 }}><span>Total ({term})</span><span className="t-num t-h3">{money(total)}</span></div>
            </div>
          </div>
          <Callout tone="navy" icon="doc" >Download this as a PDF on letterhead for your board packet, or proceed straight to PO upload to activate.</Callout>
        </div>
      )}
      {step === 2 && (
        <div className="center" style={{ padding: "16px 0" }}>
          <div className="av" style={{ width: 56, height: 56, borderRadius: 14, background: "var(--green-50)", color: "var(--green-600)", margin: "0 auto 16px" }}><Icon name="check_circle" size={30} /></div>
          <h3 className="t-h2" style={{ marginBottom: 6 }}>PO received — {P.name} activated</h3>
          <p className="muted" style={{ maxWidth: 420, margin: "0 auto" }}>Your workspace is upgraded. We’ll invoice net-30 against PO #2026-0912. A receipt and W-9 are in your billing center.</p>
        </div>
      )}
    </Modal>
  );
}

function Billing({ plan, onPlan, standalone, go }) {
  const [checkout, setCheckout] = useB(null);
  const [quote, setQuote] = useB(false);
  const [toast, setToast] = useB(null);
  const choose = (p) => { if (p.key === "scale") { setQuote(true); } else { setCheckout(p); } };
  const body = (
    <React.Fragment>
      <div className="row between wrap gap-12" style={{ marginBottom: 18 }}>
        <Segmented value="rail" onChange={() => {}} options={[{ value: "rail", label: "Plans" }]} />
        <Button variant="secondary" icon="doc" onClick={() => setQuote(true)}>Generate quote / pay by PO</Button>
      </div>
      <div className="grid grid-4" style={{ alignItems: "start" }}>
        {window.DATA.PLANS.map(p => <PlanCard key={p.key} plan={p} current={plan} onChoose={choose} />)}
      </div>
      <div className="grid grid-2" style={{ marginTop: 22, alignItems: "start" }}>
        <div className="card card-bd">
          <div className="row gap-10" style={{ marginBottom: 8 }}><span className="av" style={{ width: 34, height: 34, borderRadius: 8, background: "var(--navy-50)", color: "var(--navy-700)" }}><Icon name="lock" size={17} /></span><span className="t-title">Pay by card</span></div>
          <p className="muted t-sm">Instant activation for Free → Essentials/Standard, monthly or annual. Receipts for expense reports.</p>
        </div>
        <div className="card card-bd">
          <div className="row gap-10" style={{ marginBottom: 8 }}><span className="av" style={{ width: 34, height: 34, borderRadius: 8, background: "var(--gold-50)", color: "var(--gold-700)" }}><Icon name="doc" size={17} /></span><span className="t-title">Pay by PO / invoice</span></div>
          <p className="muted t-sm">Self-serve quote PDF with W-9, cooperative-purchasing language, and net-30 invoicing. No human in the loop.</p>
          <Button variant="secondary" size="sm" icon="download" style={{ marginTop: 12 }} onClick={() => setQuote(true)}>Generate a quote</Button>
        </div>
      </div>
    </React.Fragment>
  );

  const inner = standalone ? (
    <div className="page page-wide fade-up">
      <PageHead eyebrow="Settings · Billing" title="Plans & billing" sub="Two self-serve payment rails: card for small amounts, and a quote/PO generator for everything governments procure formally." />
      {body}
    </div>
  ) : body;

  return (
    <React.Fragment>
      {inner}
      {checkout && <CardCheckout plan={checkout} onClose={() => setCheckout(null)} onDone={() => { onPlan && onPlan(checkout.key); setCheckout(null); setToast("Upgraded to " + checkout.name); setTimeout(() => setToast(null), 2600); }} />}
      {quote && <QuoteGenerator onClose={() => setQuote(false)} />}
      {toast && <div className="card" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 90, padding: "12px 18px", boxShadow: "var(--shadow-lg)", display: "flex", gap: 10, alignItems: "center" }}><Icon name="check_circle" size={18} style={{ color: "var(--green-600)" }} /><span style={{ fontWeight: 600, fontSize: 14 }}>{toast}</span></div>}
    </React.Fragment>
  );
}

Object.assign(window, { Billing });
