# Attest — working application (auth + Postgres)

The Attest prototype wired to a real backend: **create account, sign in, sign out**, with sessions and an auth audit trail in Postgres. Built to deploy on **Railway** in one shot.

## What's real vs. demo

**Real (database-backed):**
- Account creation — collects your name/email/password **and your public entity** (name, government type, state, population tier). The compliance deadline is auto-derived from the tier (50,000+ → April 26, 2027; under 50,000 / special districts → April 26, 2028) and stored.
- Sign in / sign out with bcrypt-hashed passwords and Postgres-backed sessions (8h cookie, httpOnly, secure in production).
- Session restore on page load (`GET /api/auth/me`) — your entity name, seal initials, and live days-to-deadline drive the sidebar and topbar.
- Auth audit trail (`auth_events`): signup, login, failed login, logout, with IP.
- Per-IP rate limiting on auth endpoints.

**Still demo seed data:** documents, recommendations, sign-offs, monitoring, billing — everything inside the shell still renders from `web/data.js`. That's the next increment (real scans per workspace).

## Deploy to Railway

1. Push this folder to a GitHub repo (or use `railway up` with the CLI).
2. In Railway: **New Project → Deploy from GitHub repo** and pick the repo. Railway (Nixpacks) auto-detects Node, runs `npm run build`, then `npm start`.
3. **Add Postgres:** in the project, **+ New → Database → PostgreSQL**.
4. On the app service → **Variables**, add:
   - `DATABASE_URL` → click "Add reference" → select the Postgres service's `DATABASE_URL`
   - `SESSION_SECRET` → a long random string (e.g. `openssl rand -hex 32`)
   - `NODE_ENV` → `production`
5. **Settings → Networking → Generate Domain.** Open it. Done — migrations run automatically on boot.

Health check endpoint: `/api/health`.

> Using Railway's *external* database URL (proxy.rlwy.net) instead of the service reference? Also set `DATABASE_SSL=true`.

## Run locally

```bash
npm install
npm run build                      # transpiles JSX → public/app.js, vendors production React
DATABASE_URL=postgres://localhost/attest SESSION_SECRET=dev npm start
# → http://localhost:3000
```

Any reachable Postgres works; tables are created on boot (idempotent).

## API

| Method | Path | Body | Result |
|---|---|---|---|
| POST | `/api/auth/signup` | `{fullName, title?, email, password, entity:{name,type,state,tier}}` | 201, session started |
| POST | `/api/auth/login` | `{email, password}` | 200, session started |
| POST | `/api/auth/logout` | — | 200, session destroyed |
| GET | `/api/auth/me` | — | `{authenticated, user, entity}` or 401 |
| GET | `/api/health` | — | `{ok:true}` |

`entity.type` ∈ municipality, county, consolidated, township, school_district, special_district, university, state_agency. `entity.tier` ∈ `50k_plus`, `under_50k`. Passwords ≥ 10 chars.

## Schema

`users` (bcrypt hash, deactivated_at for signature-preserving offboarding) · `entities` (type, state, tier, derived deadline) · `memberships` (user↔entity, role, solo/team mode — first claimant is coordinator/admin) · `auth_events` (audit) · `session` (created by connect-pg-simple).

## Architecture notes

- Frontend keeps the design system's global-script architecture; `scripts/build.mjs` transpiles each JSX file with esbuild into one ordered bundle — **production React, self-hosted, no CDN, no in-browser Babel** (works on government networks).
- Live auth screens live in `web/auth_live.jsx` and *override* the demo `SignIn`/`SignUp` via the window registry — the demo funnel (entity picker → scan → reveal → claim) is untouched and still reachable from the landing page for demos.
- The broken duplicate `Confidence` component was removed; `ConfBars` is canonical (the old export name is aliased).

## Next increments (not in this build)

Password reset (needs an email provider), invite flow, real SSO (Entra ID), per-workspace scan data replacing `data.js`, entity registry table pre-seeded from the Census of Governments.
