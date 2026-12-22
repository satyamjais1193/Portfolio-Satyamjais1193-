import { createHash } from "node:crypto";

const PER_HOUR = 10;

/** Stay well under Google's own limit, so the chat never runs into it. */
const siteCap = () => Math.floor(Number(process.env.GEMINI_DAILY_LIMIT) * 0.7);

/** Google resets its daily count at midnight Pacific time. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });

/**
 * Counts one question for this visitor and for the site. The address is only
 * kept as a hash, for an hour. If the store can't be reached the answer is
 * "down", and the caller falls back to the prepared answers.
 */
export async function allow(address: string): Promise<"ok" | "visitor" | "site" | "down"> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  const cap = siteCap();
  if (!url || !token || !(cap > 0)) return "down";
  const who = createHash("sha256").update(token + address).digest("hex").slice(0, 24);
  const visitor = `ask:v:${who}:${Math.floor(Date.now() / 3_600_000)}`;
  const site = `ask:d:${today()}`;
  const run = async (commands: (string | number)[][]) => {
    const reply = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!reply.ok) throw new Error(`store ${reply.status}`);
    return ((await reply.json()) as { result: number }[]).map((r) => Number(r.result));
  };
  try {
    const [mine] = await run([["INCR", visitor], ["EXPIRE", visitor, 3600]]);
    if (!(mine <= PER_HOUR)) return "visitor";
    // only questions that will be sent count towards the site's day
    const [all] = await run([["INCR", site], ["EXPIRE", site, 172_800]]);
    return all <= cap ? "ok" : "site";
  } catch {
    return "down";
  }
}
