// Copies src/ to dist/ and injects configuration into index.html.
import {
  cpSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createLogger } from "./logger.js";

const log = createLogger("build");
const REQUIRED = ["APP_TITLE", "CURRENCY"];

// Local runs read .env; real environment variables (CI/CD) take precedence.
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) process.env[match[1]] ||= match[2];
  }
  log.info("loaded .env");
}

const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length) {
  log.error(`missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const version = (process.env.GITHUB_SHA || "local").slice(0, 7);
const values = {
  APP_TITLE: process.env.APP_TITLE,
  CURRENCY: process.env.CURRENCY,
  VERSION: version,
};
const escapeHtml = (text) =>
  text.replace(
    /[&<>"]/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char],
  );

rmSync("dist", { recursive: true, force: true });
cpSync("src", "dist", { recursive: true });

const html = readFileSync("dist/index.html", "utf8").replace(
  /\{\{(\w+)\}\}/g,
  (placeholder, name) => {
    if (!(name in values)) {
      log.error(`unknown placeholder ${placeholder} in index.html`);
      process.exit(1);
    }
    return escapeHtml(values[name]);
  },
);
writeFileSync("dist/index.html", html);
writeFileSync("dist/version.json", `${JSON.stringify({ version })}\n`);

log.info(`built dist/ (version ${version})`);
