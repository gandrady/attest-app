# Attest — ADA Title II Document Compliance Platform

An interactive, high-fidelity prototype of the redesigned platform, now evolved into a
**self-serve, multi-tenant portal** any of the ~90,837 covered US public entities can
discover, evaluate, claim, and pay for without human contact (per the Self-Serve Portal brief).
Thesis: **the free exposure scan IS the signup flow.**

Open **`index.html`**. It opens on the **marketing landing** — the public front door.
(If it opens in the app, use the user menu → **Sign out** to see the funnel.)

## The self-serve funnel (the spine)
Landing → **Find your entity** (registry typeahead, deadline auto-derive) → **Scan request**
(email capture) → **async scan status** (honest queued/crawling/partial path; "Watch a live demo
scan" keeps the animated version) → **Exposure reveal** (claim CTA + visible plan-gated product
tour) → **Claim & verify** (3-rung ladder: domain-match / inbox-proof / manual review + pending
state) → **First-run** (Solo/Team chooser + checklist) → workspace.

## What to try
- **Marketing & trust:** Security, Accessibility/VPAT, Legal, and "What our crawler does" pages.
- **Solo mode** (Settings → Entity & rates → Workspace mode): nav collapses to one "Your work"
  queue; sign dialogs require a **capacity declaration** ("Town Clerk, acting as ADA Coordinator")
  so the audit record matches Team mode.
- **Plans & billing:** card checkout **and** the self-serve **quote/PO generator** (PDF quote with
  W-9 + Sourcewell language → upload PO → activate net-30).
- **Multi-entity rollup** (Portfolio → All entities) + the topbar **entity switcher**.
- **Notification center** behind the bell; **user menu** with Switch entity / Help / Sign out and a
  clearly-labeled **DEMO-ONLY persona toggle** (not access control).
- **Staff console** (user menu → Staff console): claim-verification queue, tenants, scan jobs, registry.

## Accessibility
WCAG 2.1 AA conscious. Token fixes from the brief applied: tertiary text now ≥4.5:1; risk dots
≥3:1 non-text contrast. No color-only meaning, visible focus, skip link, honest motion.

## The flow (original in-app program)
1. **Sign in** — or click **"Start a free exposure scan"** to run the onboarding.
2. **Onboarding wizard** → entity profile (deadline auto-derived from population) → sources → scan.
3. **Animated scan** → **Exposure Reveal** (the export-ready sales artifact, acceptance criterion #5).
4. **Sign in** to enter the program shell.

## Try these
- **Switch persona** (top-right avatar): Coordinator, Counsel, Web Manager, Department owner, Viewer.
  Each lands on a role-shaped home / queue with its own next-best-actions.
- **Recommendations** → "Review & apply" a card → the bulk-rule preview → named-signer sign-off
  (exception rules are role-gated to Counsel / Coordinator).
- **Sign-offs** (as Counsel) → inspect a sample → sign or reject.
- **Review queues** → keyboard-driven classification (Enter = accept, C = correct).
- **Program** → exposure burn-down chart, phase checklist, department scorecards, live activity.
- **Inventory** → filter, open a document drawer, per-document triage.

## The accountability grammar (used everywhere)
- **Machine-proposed** = dashed indigo treatment + `cpu` "engine" tag + banded confidence (high/med/low).
- **Human-decided** = solid gold-accented signer chip with name, role, timestamp.
- Estimated values carry a `≈` mark, visually distinct from measured ones.
- The audit trail links every agent proposal to the human action that accepted or overrode it.

## File map
| File | Role |
|---|---|
| `styles.css` | Design system — civic navy/gold, Public Sans + IBM Plex Mono, components |
| `data.js` | Seed data (Metro Nashville demo: 831 docs, ~$187K exposure) |
| `icons.jsx` | Lucide-style icon set |
| `components.jsx` | Shared primitives (Button, Badge, RiskPill, Confidence, EngineTag, SignerChip, Drawer, Modal…) |
| `shell.jsx` | Logo, sidebar nav, topbar, entity + role switcher |
| `app.jsx` | Auth flow + routed shell |
| `screens_*.jsx` | One file per surface (home, reco, inventory, signoffs, program, remediation, work/review, monitoring, reports, settings, auth) |

## Notes
- Civic, trustworthy, calm; WCAG-2.1-AA-conscious (semantic structure, visible focus, no color-only
  meaning, honest motion gated to `prefers-reduced-motion`). Built for 1366×768 and printing.
- **Fonts** load from Google Fonts (Public Sans — the US government typeface — and IBM Plex Mono).
  Self-host the binaries for offline/locked-down government environments.
- A prototype: data is seeded and most write actions are simulated (toasts/optimistic state).
