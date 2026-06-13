/* Attest — registry routes: public typeahead search + single-entity lookup.
   These power the "find your entity" step of the self-serve funnel.
   No auth required (the registry roster is public information); claim
   results and scan data are NOT exposed here. */
const express = require("express");
const { pool } = require("./db");

const router = express.Router();

const TYPE_LABELS = {
  municipality: "City / town / village", county: "County",
  consolidated: "Consolidated city-county", township: "Township",
  school_district: "School district", special_district: "Special district",
  university: "Public college / university", state_agency: "State agency",
};

function shapeEntity(r) {
  return {
    id: String(r.id),
    geoid: r.geoid || null,
    name: r.name,
    short: r.short_name || r.name,
    type: r.entity_type,
    typeLabel: TYPE_LABELS[r.entity_type] || r.entity_type,
    state: r.state,
    population: r.population != null ? Number(r.population) : null,
    tier: r.population_tier || null,
    deadlineISO: r.deadline ? (r.deadline instanceof Date ? r.deadline.toISOString().slice(0, 10) : String(r.deadline).slice(0, 10)) : null,
    domains: r.domains || [],
    claimStatus: r.claim_status,
  };
}

/* GET /api/registry/search?q=nashv&state=TN&limit=10 */
router.get("/search", async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();
    const state = (req.query.state || "").toString().trim().toUpperCase();
    const limit = Math.min(25, Math.max(1, parseInt(req.query.limit, 10) || 10));
    if (q.length < 2) return res.json({ results: [] });

    const params = [`%${q.toLowerCase()}%`];
    let where = "lower(name) LIKE $1";
    if (/^[A-Z]{2}$/.test(state)) { params.push(state); where += ` AND state = $${params.length}`; }
    params.push(limit);

    const { rows } = await pool.query(
      `SELECT id, geoid, name, short_name, entity_type, state, population,
              population_tier, deadline, domains, claim_status
         FROM entities
        WHERE ${where}
        ORDER BY (claim_status='claimed') ASC, population DESC NULLS LAST, name ASC
        LIMIT $${params.length}`,
      params
    );
    res.json({ results: rows.map(shapeEntity) });
  } catch (err) {
    console.error("registry search error:", err);
    res.status(500).json({ errors: ["Registry search failed."] });
  }
});

/* GET /api/registry/:id  (numeric ids only) */
router.get("/:id", async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(404).json({ errors: ["Entity not found."] });
  try {
    const { rows } = await pool.query(
      `SELECT id, geoid, name, short_name, entity_type, state, population,
              population_tier, deadline, domains, claim_status
         FROM entities WHERE id = $1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ errors: ["Entity not found."] });
    res.json({ entity: shapeEntity(rows[0]) });
  } catch (err) {
    console.error("registry lookup error:", err);
    res.status(500).json({ errors: ["Registry lookup failed."] });
  }
});

module.exports = router;
