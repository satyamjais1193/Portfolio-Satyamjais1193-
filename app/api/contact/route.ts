import { createHash } from "node:crypto";
import { profile } from "@/content/profile";
import { check, subject, type Message } from "@/lib/contact/check";

export const maxDuration = 20;

const PER_HOUR = 3;
const PER_DAY = 40;
const MAX_BODY = 20_000;

const say = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const refuse = (error: string, status: number) => say({ error }, status);
const hash = (text: string) => createHash("sha256").update(text).digest("hex");

/**
 * Counts one message for this visitor and for the site. The address is only
 * kept as a hash, for an hour. If the store can't be reached the answer is
 * "down", and nothing is sent.
 */
async function allow(address: string): Promise<"ok" | "visitor" | "site" | "down"> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) return "down";
  const visitor = `contact:v:${hash(token + address).slice(0, 24)}:${Math.floor(Date.now() / 3_600_000)}`;
  const site = `contact:d:${new Date().toISOString().slice(0, 10)}`;
  const count = async (key: string, seconds: number) => {
    const reply = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, seconds]]),
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    const [first] = reply.ok ? ((await reply.json()) as { result?: unknown }[]) : [];
    if (typeof first?.result !== "number") throw new Error("store");
    return first.result;
  };
  try {
    if ((await count(visitor, 3600)) > PER_HOUR) return "visitor";
    return (await count(site, 172_800)) > PER_DAY ? "site" : "ok";
  } catch {
    return "down";
  }
}

/** Hands the message to Resend. The answer is "sent" only when Resend returns its id. */
async function send({ name, email, message }: Message, key: string): Promise<"sent" | "refused" | "unsure"> {
  const body = JSON.stringify({
    from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
    to: [process.env.CONTACT_TO || profile.email],
    reply_to: email,
    subject: subject(name),
    text: `${message}\n\nFrom: ${name}\nEmail: ${email}`,
  });
  try {
    const reply = await fetch("https://api.resend.com/emails", {
      method: "POST",
      // the same message sent again within a day is delivered once
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "User-Agent": "portfolio-contact", "Idempotency-Key": hash(body) },
      body,
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!reply.ok) {
      console.error(`contact: resend ${reply.status}`);
      return "refused";
    }
    if (typeof ((await reply.json()) as { id?: unknown } | null)?.id === "string") return "sent";
    console.error("contact: resend gave no id");
  } catch (error) {
    // only the kind of error: its message could quote the reply
    console.error("contact: resend", error instanceof Error ? error.name : "failed");
  }
  return "unsure";
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("Not allowed.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return refuse("Your message is too long, so it wasn't sent.", 413);

  let body: Record<string, unknown> | null;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return refuse("Your message is too long, so it wasn't sent.", 413);
    body = JSON.parse(text);
  } catch {
    return refuse("Your message couldn't be read, so it wasn't sent.", 400);
  }

  // The hidden field is only filled in by bots. They get an ordinary answer, without `sent`.
  if (body?.website) return say({ ok: true });

  const { message, errors } = check(body);
  if (Object.keys(errors).length) return say({ error: "Your message wasn't sent. Check the fields above.", fields: errors }, 400);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact: no key");
    return refuse("Your message wasn't sent. The form isn't working right now.", 503);
  }

  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const verdict = await allow(address);
  if (verdict === "visitor") return refuse(`Your message wasn't sent. The form takes ${PER_HOUR} messages an hour from one visitor.`, 429);
  if (verdict === "site") return refuse("Your message wasn't sent. The form has reached its limit for today.", 429);
  if (verdict === "down") {
    console.error("contact: store down");
    return refuse("Your message wasn't sent. The form isn't working right now.", 503);
  }

  const result = await send(message, key);
  if (result === "sent") return say({ ok: true, sent: true });
  return refuse(result === "refused" ? "Your message wasn't sent. The form isn't working right now." : "I can't confirm that your message was sent.", 503);
}
