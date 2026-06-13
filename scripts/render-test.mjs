import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

const react = readFileSync("public/vendor/react.min.js", "utf8");
const reactDom = readFileSync("public/vendor/react-dom.min.js", "utf8");
const app = readFileSync("public/app.js", "utf8");

const dom = new JSDOM(`<!doctype html><html><body><div id="root"></div></body></html>`, {
  runScripts: "outside-only", pretendToBeVisual: true, url: "http://localhost/",
});
const { window } = dom;
// minimal shims
window.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ authenticated: false }) });
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {};
const errors = [];
window.addEventListener("error", (e) => errors.push(e.error ? e.error.stack : e.message));

const run = (src, label) => {
  try { window.eval(src); }
  catch (e) { errors.push(`[${label}] ${e.stack || e}`); }
};
run(react, "react");
run(reactDom, "react-dom");
run(app, "app");

// allow effects/microtasks
await new Promise((r) => setTimeout(r, 300));

const rootHtml = window.document.getElementById("root").innerHTML;
console.log("errors:", errors.length);
errors.slice(0, 5).forEach((e) => console.log("  •", e.split("\n").slice(0,3).join(" | ")));
console.log("root mounted content length:", rootHtml.length);
console.log("renders something:", rootHtml.length > 50 ? "YES" : "NO (empty root)");
process.exit(errors.length ? 1 : 0);
