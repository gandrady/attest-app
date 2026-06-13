/* Attest — bulk entity registry importer.
   Re-runnable: upserts on geoid (Census GEOID/FIPS). Loads entities as
   `unclaimed` so users can later claim them via the self-serve funnel.

   Usage:
     node scripts/import-entities.mjs path/to/entities.csv
     node scripts/import-entities.mjs --dry-run path/to/entities.csv

   Expected CSV columns (header row required; extra columns ignored):
     geoid          Census GEOID/FIPS (stable key). Optional but strongly recommended.
     name           Legal/common entity name (required)
     short_name     Display short name (optional; derived if absent)
     entity_type    one of: municipality county consolidated township
                    school_district special_district university state_agency (required)
     state          2-letter USPS code (required)
     population     integer (optional; tier/deadline derived when present)
     domains        space- or semicolon-separated hostnames (optional)
     data_source    provenance tag (optional; defaults to the file's basename)

   Tier rules: special_district -> under_50k always; else population>=50000 -> 50k_plus;
   unknown population -> tier/deadline left NULL (claimable; set later by enrichment). */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { pool, migrate, deriveTier, deadlineFor } from "../server/db.js";

const VALID_TYPES = new Set(["municipality","county","consolidated","township","school_district","special_district","university","state_agency"]);

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const file = args.find((a) => !a.startsWith("--"));
if (!file) { console.error("Usage: node scripts/import-entities.mjs [--dry-run] <csv>"); process.exit(1); }

// Minimal RFC-4180-ish CSV parser (handles quotes, commas, newlines in quotes).
function parseCSV(text) {
  const rows = []; let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else {
      if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c === "\r") { /* skip */ }
      else field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length && r.some((x) => x.trim() !== ""));
}

function deriveShort(name) {
  return name.split("–")[0].split(",")[0].trim();
}
function parseDomains(s) {
  if (!s) return [];
  return s.split(/[;\s]+/).map((d) => d.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
}

async function main() {
  const raw = parseCSV(readFileSync(file, "utf8"));
  if (!raw.length) { console.error("Empty CSV."); process.exit(1); }
  const header = raw[0].map((h) => h.trim().toLowerCase());
  const col = (name) => header.indexOf(name);
  const need = ["name", "entity_type", "state"];
  for (const n of need) if (col(n) === -1) { console.error(`Missing required column: ${n}`); process.exit(1); }

  const source = basename(file).replace(/\.[^.]+$/, "");
  const rows = raw.slice(1);
  const stats = { total: rows.length, inserted: 0, updated: 0, skipped: 0, tierKnown: 0, tierNull: 0 };
  const problems = [];

  if (!dryRun) await migrate();
  const client = dryRun ? null : await pool.connect();
  if (client) await client.query("BEGIN");

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const get = (n) => { const idx = col(n); return idx === -1 ? "" : (r[idx] || "").trim(); };
    const name = get("name");
    const type = get("entity_type").toLowerCase();
    const state = get("state").toUpperCase();
    const geoid = get("geoid") || null;
    const popRaw = get("population");
    const population = popRaw && /^\d+$/.test(popRaw) ? parseInt(popRaw, 10) : null;
    const short = get("short_name") || deriveShort(name);
    const domains = parseDomains(get("domains"));
    const dataSource = get("data_source") || source;

    if (!name || name.length < 2) { stats.skipped++; problems.push(`row ${i + 2}: missing name`); continue; }
    if (!VALID_TYPES.has(type)) { stats.skipped++; problems.push(`row ${i + 2}: bad entity_type "${type}"`); continue; }
    if (!/^[A-Z]{2}$/.test(state)) { stats.skipped++; problems.push(`row ${i + 2}: bad state "${state}"`); continue; }

    const tier = deriveTier(population, type);
    const deadline = deadlineFor(tier);
    tier ? stats.tierKnown++ : stats.tierNull++;

    if (dryRun) { stats.inserted++; continue; }

    // Upsert on geoid when present; otherwise insert (no natural key to dedupe on).
    // NEVER downgrade a claimed row back to unclaimed.
    if (geoid) {
      const up = await client.query(
        `INSERT INTO entities (geoid, name, short_name, entity_type, state, population, population_tier, deadline, domains, claim_status, data_source, imported_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'unclaimed',$10, now())
         ON CONFLICT (geoid) DO UPDATE SET
           name = EXCLUDED.name,
           short_name = EXCLUDED.short_name,
           entity_type = EXCLUDED.entity_type,
           state = EXCLUDED.state,
           population = EXCLUDED.population,
           population_tier = EXCLUDED.population_tier,
           deadline = EXCLUDED.deadline,
           domains = CASE WHEN array_length(EXCLUDED.domains,1) IS NULL THEN entities.domains ELSE EXCLUDED.domains END,
           data_source = EXCLUDED.data_source,
           imported_at = now()
         RETURNING (xmax = 0) AS inserted`,
        [geoid, name, short, type, state, population, tier, deadline, domains, dataSource]
      );
      up.rows[0].inserted ? stats.inserted++ : stats.updated++;
    } else {
      await client.query(
        `INSERT INTO entities (name, short_name, entity_type, state, population, population_tier, deadline, domains, claim_status, data_source, imported_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'unclaimed',$9, now())`,
        [name, short, type, state, population, tier, deadline, domains, dataSource]
      );
      stats.inserted++;
    }
  }

  if (client) { await client.query("COMMIT"); client.release(); }

  console.log(dryRun ? "\n— DRY RUN (no writes) —" : "\n— IMPORT COMPLETE —");
  console.table(stats);
  if (problems.length) {
    console.log(`\n${problems.length} problem row(s):`);
    problems.slice(0, 20).forEach((p) => console.log("  " + p));
    if (problems.length > 20) console.log(`  …and ${problems.length - 20} more`);
  }
  await pool.end();
}

main().catch((e) => { console.error("Import failed:", e); process.exit(1); });
