/* Attest build — transpile JSX (global-scope architecture preserved),
   vendor production React, copy assets, emit production index.html. */
import { mkdirSync, rmSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const web = join(root, "web");
const pub = join(root, "public");

// Load order matters: files share global scope via window assignments.
const ORDER = [
  "data.js", "data_portal.js",
  "icons.jsx", "components.jsx", "components_portal.jsx", "shell.jsx",
  "marketing.jsx", "screens_auth.jsx", "auth_live.jsx", "screens_funnel.jsx",
  "screens_home.jsx", "screens_reco.jsx", "screens_inventory.jsx",
  "screens_signoffs.jsx", "screens_program.jsx", "screens_remediation.jsx",
  "screens_work_review.jsx", "screens_monitoring.jsx", "screens_reports.jsx",
  "screens_settings.jsx", "screens_billing.jsx", "screens_admin.jsx",
  "app.jsx",
];

rmSync(pub, { recursive: true, force: true });
mkdirSync(join(pub, "vendor"), { recursive: true });

// 1) Vendor production React UMD builds (self-hosted: no CDN at runtime)
cpSync(join(root, "node_modules/react/umd/react.production.min.js"), join(pub, "vendor/react.min.js"));
cpSync(join(root, "node_modules/react-dom/umd/react-dom.production.min.js"), join(pub, "vendor/react-dom.min.js"));

// 2) Transpile every source file into ONE concatenated app bundle (order preserved)
// Files were authored as separate <script> tags sharing global scope (bare
// useState/useEffect etc. from React). Under IIFE-per-file wrapping those would
// not cross file boundaries, so we hoist the hooks to globalThis up front.
let bundle = "\"use strict\";\n";
bundle += "var { useState, useEffect, useRef, useMemo, useCallback, useReducer, useContext, Fragment } = React;\n";
bundle += "Object.assign(globalThis, { useState, useEffect, useRef, useMemo, useCallback, useReducer, useContext });\n";
for (const f of ORDER) {
  const src = readFileSync(join(web, f), "utf8");
  const out = esbuild.transformSync(src, {
    loader: f.endsWith(".jsx") ? "jsx" : "js",
    jsx: "transform",
    target: "es2019",
    minify: false,
  });
  // IIFE per file: top-level consts stay file-scoped, exactly like separate <script> tags.
  // Files already publish shared symbols via Object.assign(window, {...}).
  bundle += `\n/* ===== ${f} ===== */\n(function(){\n${out.code}\n})();\n`;
}
writeFileSync(join(pub, "app.js"), bundle);

// 3) Copy styles
cpSync(join(web, "styles.css"), join(pub, "styles.css"));

// 4) Production index.html — system-font fallbacks keep it working offline/on gov networks
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Attest — ADA Title II Compliance</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css" />
</head>
<body>
<div id="root"></div>
<script src="/vendor/react.min.js"></script>
<script src="/vendor/react-dom.min.js"></script>
<script src="/app.js"></script>
</body>
</html>\n`;
writeFileSync(join(pub, "index.html"), html);

console.log("Build complete → public/ (app.js, vendored React, styles, index.html)");
