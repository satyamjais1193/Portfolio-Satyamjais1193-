// Copies the site's keys from .env to the linked Vercel project (production).
// Values go through stdin and are never printed. Run: node scripts/vercel-env.mjs
// Add names to copy only those, e.g. node scripts/vercel-env.mjs GEMINI_MODEL
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const NEEDED = ["GEMINI_API_KEY", "GEMINI_MODEL", "GEMINI_DAILY_LIMIT", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "RESEND_API_KEY"];
const dry = process.argv.includes("--dry");
const only = process.argv.slice(2).filter((a) => a !== "--dry");

if (!dry && !existsSync(".vercel/project.json")) {
  console.error("This folder isn't linked to a Vercel project yet. Run the link step first.");
  process.exit(1);
}
if (!dry && spawnSync("npx -y vercel@latest whoami", { shell: true, stdio: "ignore", timeout: 60_000 }).status !== 0) {
  console.error("This terminal isn't signed in to Vercel. Run this first, then try again:\n\n  npx -y vercel@latest login\n");
  process.exit(1);
}
const env = {};
for (const line of readFileSync(".env", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
}
let failed = false;
for (const name of NEEDED.filter((n) => !only.length || only.includes(n))) {
  if (!env[name]) {
    console.log(`${name}: missing in .env`);
    failed = true;
    continue;
  }
  if (dry) {
    console.log(`${name}: ready`);
    continue;
  }
  const run = spawnSync(`npx -y vercel@latest env add ${name} --environment production --force --yes`, { input: env[name], shell: true, encoding: "utf8" });
  console.log(`${name}: ${run.status === 0 ? "saved" : "failed"}`);
  if (run.status !== 0) {
    console.log(run.stderr.replaceAll(env[name], "[hidden]").trim().split("\n").slice(-3).join("\n"));
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
