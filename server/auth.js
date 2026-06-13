/* Attest — auth routes (signup creates user + entity workspace + admin membership) */
const express = require("express");
const bcrypt = require("bcryptjs");
const { pool, DEADLINES, deriveTier, deadlineFor } = require("./db");

const router = express.Router();

const ENTITY_TYPES = new Set([
  "county", "municipality", "township", "school_district",
  "special_district", "consolidated", "university", "state_agency",
]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function logEvent(req, event, { userId = null, email = null } = {}) {
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString().split(",")[0].trim();
  pool.query(
    "INSERT INTO auth_events (user_id, email, event, ip) VALUES ($1,$2,$3,$4)",
    [userId, email, event, ip]
  ).catch((e) => console.error("auth_event insert failed:", e.message));
}

function daysTo(dateStr) {
  if (!dateStr) return null;
  const ms = new Date(dateStr + "T00:00:00Z") - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}

async function currentSession(req) {
  if (!req.session || !req.session.userId) return null;
  const { rows } = await pool.query(
    `SELECT u.id AS user_id, u.email, u.full_name, u.title,
            m.role, m.mode,
            e.id AS entity_id, e.name AS entity_name, e.short_name,
            e.entity_type, e.state, e.population_tier, e.deadline::text AS deadline
       FROM users u
       JOIN memberships m ON m.user_id = u.id AND m.status = 'active'
       JOIN entities e    ON e.id = m.entity_id
      WHERE u.id = $1 AND u.deactivated_at IS NULL
      ORDER BY m.created_at ASC
      LIMIT 1`,
    [req.session.userId]
  );
  return rows[0] || null;
}

function shape(row) {
  return {
    user: { id: row.user_id, email: row.email, name: row.full_name, title: row.title, role: row.role, mode: row.mode },
    entity: {
      id: row.entity_id,
      name: row.entity_name,
      short: row.short_name || row.entity_name,
      type: row.entity_type,
      state: row.state,
      tier: row.population_tier,
      deadlineISO: row.deadline,
      daysToDeadline: daysTo(row.deadline),
    },
  };
}

/* ---------- POST /api/auth/signup ----------
   Two paths:
   (A) Claim a registry entity: body.registryId points to an existing
       unclaimed/claim_pending row → we claim it (first claimant = admin).
   (B) Create a new entity (escape hatch for entities not yet in the registry):
       body.entity {name,type,state,tier} → insert a fresh claimed row. */
router.post("/signup", async (req, res) => {
  try {
    const { fullName, title, email, password, entity, registryId } = req.body || {};
    const errors = [];

    if (!fullName || fullName.trim().length < 2) errors.push("Your name is required.");
    if (!email || !EMAIL_RE.test(email)) errors.push("A valid work email is required.");
    if (!password || password.length < 10) errors.push("Password must be at least 10 characters.");

    const claiming = registryId != null && registryId !== "";
    if (!claiming) {
      // New-entity path needs full entity detail.
      if (!entity || !entity.name || entity.name.trim().length < 2) errors.push("Public entity name is required.");
      if (!entity || !ENTITY_TYPES.has(entity.type)) errors.push("Choose a valid government type.");
      if (!entity || !entity.state || !/^[A-Z]{2}$/.test(entity.state)) errors.push("Choose a state.");
      if (!entity || !DEADLINES[entity.tier]) errors.push("Choose a population tier.");
    }
    if (errors.length) return res.status(400).json({ errors });

    const normEmail = email.trim().toLowerCase();
    const hash = await bcrypt.hash(password, 12);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const u = await client.query(
        `INSERT INTO users (email, password_hash, full_name, title)
         VALUES ($1,$2,$3,$4) RETURNING id`,
        [normEmail, hash, fullName.trim(), (title || "").trim() || null]
      );

      let entityId;
      if (claiming) {
        // Lock the registry row so two simultaneous claimants can't both win.
        const r = await client.query(
          `SELECT id, claim_status FROM entities WHERE id = $1 FOR UPDATE`,
          [registryId]
        );
        if (!r.rows.length) { await client.query("ROLLBACK"); return res.status(404).json({ errors: ["That entity wasn't found in the registry."] }); }
        if (r.rows[0].claim_status === "claimed") {
          await client.query("ROLLBACK");
          return res.status(409).json({ errors: ["This entity has already been claimed. Ask the current admin to invite you, or accept an invitation."] });
        }
        await client.query(`UPDATE entities SET claim_status = 'claimed' WHERE id = $1`, [registryId]);
        entityId = registryId;
      } else {
        // Escape hatch: derive tier/deadline from what we were given.
        const tier = entity.tier; // validated above
        const e = await client.query(
          `INSERT INTO entities (name, short_name, entity_type, state, population_tier, deadline, claim_status, data_source)
           VALUES ($1,$2,$3,$4,$5,$6,'claimed','user_created') RETURNING id`,
          [
            entity.name.trim(),
            (entity.shortName || "").trim() || entity.name.trim().split("–")[0].trim(),
            entity.type, entity.state, tier, DEADLINES[tier],
          ]
        );
        entityId = e.rows[0].id;
      }

      // First claimant = Workspace Admin (coordinator role, solo mode).
      await client.query(
        `INSERT INTO memberships (user_id, entity_id, role, mode) VALUES ($1,$2,'coordinator','solo')`,
        [u.rows[0].id, entityId]
      );
      await client.query("COMMIT");

      req.session.regenerate((err) => {
        if (err) return res.status(500).json({ errors: ["Session error. Try signing in."] });
        req.session.userId = u.rows[0].id;
        logEvent(req, "signup", { userId: u.rows[0].id, email: normEmail });
        res.status(201).json({ ok: true });
      });
    } catch (err) {
      await client.query("ROLLBACK");
      if (err.code === "23505") return res.status(409).json({ errors: ["An account with that email already exists. Sign in instead."] });
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error("signup error:", err);
    res.status(500).json({ errors: ["Something went wrong creating your account."] });
  }
});

/* ---------- POST /api/auth/login ---------- */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ errors: ["Email and password are required."] });
    const normEmail = email.trim().toLowerCase();

    const { rows } = await pool.query(
      "SELECT id, password_hash, deactivated_at FROM users WHERE email = $1",
      [normEmail]
    );
    const generic = { errors: ["That email and password combination didn't match."] };
    if (!rows.length || rows[0].deactivated_at) {
      logEvent(req, "login_failed", { email: normEmail });
      return res.status(401).json(generic);
    }
    const ok = await bcrypt.compare(password, rows[0].password_hash);
    if (!ok) {
      logEvent(req, "login_failed", { userId: rows[0].id, email: normEmail });
      return res.status(401).json(generic);
    }
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ errors: ["Session error. Try again."] });
      req.session.userId = rows[0].id;
      logEvent(req, "login", { userId: rows[0].id, email: normEmail });
      res.json({ ok: true });
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ errors: ["Something went wrong signing you in."] });
  }
});

/* ---------- POST /api/auth/logout ---------- */
router.post("/logout", (req, res) => {
  const uid = req.session && req.session.userId;
  if (uid) logEvent(req, "logout", { userId: uid });
  req.session.destroy(() => {
    res.clearCookie("attest.sid");
    res.json({ ok: true });
  });
});

/* ---------- GET /api/auth/me ---------- */
router.get("/me", async (req, res) => {
  try {
    const row = await currentSession(req);
    if (!row) return res.status(401).json({ authenticated: false });
    res.json({ authenticated: true, ...shape(row) });
  } catch (err) {
    console.error("me error:", err);
    res.status(500).json({ errors: ["Session lookup failed."] });
  }
});

module.exports = router;
