/* Attest — server entrypoint. Sessions in Postgres, static SPA from /public. */
const path = require("path");
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { pool, migrate } = require("./db");
const authRoutes = require("./auth");

const app = express();
const PORT = process.env.PORT || 3000;
const PROD = process.env.NODE_ENV === "production";

if (!process.env.SESSION_SECRET && PROD) {
  console.error("FATAL: SESSION_SECRET must be set in production.");
  process.exit(1);
}

app.set("trust proxy", 1); // Railway sits behind a proxy; needed for secure cookies
app.disable("x-powered-by");
app.use(express.json({ limit: "256kb" }));

app.use(
  session({
    store: new PgSession({ pool, createTableIfMissing: true }),
    name: "attest.sid",
    secret: process.env.SESSION_SECRET || "dev-only-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: PROD, // HTTPS-only cookies in production (Railway terminates TLS)
      maxAge: 1000 * 60 * 60 * 8, // 8h sessions; government idle policies tend shorter, tune later
    },
  })
);

// Light brute-force damper on auth endpoints (per-IP, in-memory)
const hits = new Map();
app.use("/api/auth", (req, res, next) => {
  if (req.method !== "POST") return next();
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString().split(",")[0].trim();
  const now = Date.now();
  const rec = hits.get(ip) || { n: 0, t: now };
  if (now - rec.t > 15 * 60 * 1000) { rec.n = 0; rec.t = now; }
  rec.n += 1;
  hits.set(ip, rec);
  if (rec.n > 60) return res.status(429).json({ errors: ["Too many attempts. Try again in a few minutes."] });
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/registry", require("./registry"));

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false });
  }
});

// Static SPA
const pub = path.join(__dirname, "..", "public");
app.use(express.static(pub, { maxAge: PROD ? "1h" : 0, index: "index.html" }));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(pub, "index.html")));

migrate()
  .then(() => app.listen(PORT, () => console.log(`Attest listening on :${PORT} (${PROD ? "production" : "dev"})`)))
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  });
