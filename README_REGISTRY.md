# Registry & Bulk Import — addendum

This build adds the **national entity registry** layer: the `entities` table can now
hold all ~90,837 covered governments as `unclaimed` rows, pre-loaded before anyone
signs up, and users **claim** their entity at signup.

## What changed in the data model

`entities` gained:

| Column | Purpose |
|---|---|
| `geoid` (UNIQUE) | Census GEOID/FIPS — the stable import key; makes imports idempotent |
| `population` | actual figure; tier + deadline are **derived** from it |
| `domains TEXT[]` | website hostnames — for scanning and email-domain verification |
| `claim_status` | `unclaimed` → `claim_pending` → `claimed` (the claim state machine) |
| `data_source` | provenance (e.g. `census_cog_2022`, `user_created`) |
| `imported_at` | load timestamp |

`population_tier` and `deadline` are now **nullable** (an entity with unknown
population is still claimable; enrich it later). Tier derivation lives in
`server/db.js` (`deriveTier`): special districts → `under_50k` always; otherwise
≥50,000 → `50k_plus`. Existing self-created workspaces are auto-marked `claimed`
by the boot migration, so upgrading an existing database is safe.

## Signup is now find-or-claim

`POST /api/auth/signup` accepts either:
- `registryId` — claim an existing registry row (locked `FOR UPDATE`; first
  verified claimant becomes Workspace Admin; double-claim returns 409), **or**
- `entity:{name,type,state,tier}` — the escape hatch for entities not yet in the
  registry (creates a fresh `claimed` row, `data_source='user_created'`).

The signup screen does live registry typeahead against `/api/registry/search`
and falls back to manual entry.

## Registry API (public — roster only, no scan data)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/registry/search?q=&state=&limit=` | typeahead; min 2 chars; claimed rows sort last |
| GET | `/api/registry/:id` | single entity (numeric id) |

## Bulk importer

```bash
node scripts/import-entities.mjs --dry-run data/sample-entities.csv   # validate, no writes
node scripts/import-entities.mjs data/sample-entities.csv             # load / upsert
```

Re-runnable: upserts on `geoid` (rows without a geoid are inserted). **Never
downgrades a `claimed` row back to `unclaimed`.** Reports inserted/updated/skipped
and lists problem rows. CSV columns: `geoid, name, short_name, entity_type, state,
population, domains, data_source` (name/entity_type/state required).

## Sourcing the real 90,837

No single file exists. Assemble from:
1. **Census of Governments** (roster + GEOIDs + entity types) — the spine.
2. **Census population products** (ACS/Population Estimates) — join on GEOID; only
   ~19,500 "places" are enumerated, so many small municipalities will have null
   population (still claimable).
3. **CISA `.gov` registry** (publicly downloadable list of authorized `.gov`
   domains) — best free source for the `domains` column; supplement with state
   municipal-league directories.

Load in that order; the importer's upsert-on-geoid means each pass enriches the
prior one (population pass, then domain pass) without creating duplicates.
