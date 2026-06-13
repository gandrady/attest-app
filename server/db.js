/* Attest — Postgres pool + boot-time migrations (idempotent).
   The `entities` table doubles as a national REGISTRY: rows can exist as
   `unclaimed` (pre-loaded from the Census of Governments + .gov domains)
   before any user signs up, then move to `claimed` on verification. */
const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("FATAL: DATABASE_URL is not set. On Railway, add a Postgres service and reference its DATABASE_URL.");
  process.exit(1);
}

const needsSSL =
  process.env.DATABASE_SSL === "true" ||
  /proxy\.rlwy\.net|amazonaws\.com|render\.com|neon\.tech/.test(connectionString);

const pool = new Pool({
  connectionString,
  ssl: needsSSL ? { rejectUnauthorized: false } : false,
});

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id              BIGSERIAL PRIMARY KEY,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  title           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deactivated_at  TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS entities (
  id              BIGSERIAL PRIMARY KEY,
  geoid           TEXT UNIQUE,
  name            TEXT NOT NULL,
  short_name      TEXT,
  entity_type     TEXT NOT NULL,
  state           TEXT NOT NULL,
  population      INTEGER,
  population_tier TEXT CHECK (population_tier IN ('50k_plus','under_50k')),
  deadline        DATE,
  domains         TEXT[] NOT NULL DEFAULT '{}',
  claim_status    TEXT NOT NULL DEFAULT 'unclaimed'
                  CHECK (claim_status IN ('unclaimed','claim_pending','claimed')),
  data_source     TEXT,
  imported_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS entities_state_idx ON entities (state);
CREATE INDEX IF NOT EXISTS entities_claim_idx ON entities (claim_status);
CREATE INDEX IF NOT EXISTS entities_name_idx  ON entities (lower(name));

CREATE TABLE IF NOT EXISTS memberships (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id),
  entity_id   BIGINT NOT NULL REFERENCES entities(id),
  role        TEXT NOT NULL DEFAULT 'coordinator',
  mode        TEXT NOT NULL DEFAULT 'solo',
  status      TEXT NOT NULL DEFAULT 'active',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, entity_id)
);

CREATE TABLE IF NOT EXISTS auth_events (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT,
  email       TEXT,
  event       TEXT NOT NULL,
  ip          TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_events_user_idx ON auth_events (user_id, created_at);
`;

// Forward-migration for DBs created before registry columns existed. Safe every boot.
const ALTERS = [
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS geoid TEXT",
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS population INTEGER",
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS domains TEXT[] NOT NULL DEFAULT '{}'",
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS claim_status TEXT NOT NULL DEFAULT 'unclaimed'",
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS data_source TEXT",
  "ALTER TABLE entities ADD COLUMN IF NOT EXISTS imported_at TIMESTAMPTZ",
  "UPDATE entities SET claim_status='claimed' WHERE id IN (SELECT entity_id FROM memberships)",
];

async function migrate() {
  await pool.query(SCHEMA);
  for (const sql of ALTERS) {
    try { await pool.query(sql); }
    catch (e) { console.warn("migration step skipped:", e.message); }
  }
  console.log("DB migrations applied.");
}

const DEADLINES = { "50k_plus": "2027-04-26", "under_50k": "2028-04-26" };

// Special districts are in the later wave regardless of size.
function deriveTier(population, entityType) {
  if (entityType === "special_district") return "under_50k";
  if (population == null) return null;
  return population >= 50000 ? "50k_plus" : "under_50k";
}
function deadlineFor(tier) { return tier ? DEADLINES[tier] : null; }

module.exports = { pool, migrate, DEADLINES, deriveTier, deadlineFor };
