// Copies the site's keys from .env to the linked Vercel project (production).
// Values go through stdin and are never printed. Run: node scripts/vercel-env.mjs
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const NEEDED = ["GEMINI_API_KEY", "GEMINI_MODEL", "GEMINI_DAILY_LIMIT", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "RESEND_API_KEY"];
const dry = process.argv.includes("--dry");

if (!dry && !existsSync(".vercel/project.json")) {
  console.error("This folder isn't linked to a Vercel project yet. Run the link step first.");
  process.exit(1);
}
const env = {};
for (const line of readFileSync(".env", "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
}
let failed = false;
for (const name of NEEDED) {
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
