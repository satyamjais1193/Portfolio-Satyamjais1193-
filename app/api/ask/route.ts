import { readFileSync } from "node:fs";
import { join } from "node:path";
import { prepared } from "@/content/starters";
import { citedProjects, instructions, MAX_JOB, MAX_QUESTION, MAX_WORDS, readSources, sectionNames, sectionText, sentenceGate, wrap, type Mode } from "@/lib/ask/check";
import { allow } from "@/lib/ask/limits";

export const maxDuration = 30;

const notes = readFileSync(join(process.cwd(), "content/about-me.md"), "utf8");
const names = sectionNames(notes);

// Google's free tier may not serve visitors in the EEA, the UK or Switzerland.
const NOT_SERVED = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH".split(" "));

type Line =
  | { type: "sources"; names: string[] }
  | { type: "text"; text: string }
  | { type: "unknown" }
  | { type: "fallback"; reason: "visitor" | "busy" | "region" };

const headers = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" };
const encode = (line: Line) => new TextEncoder().encode(JSON.stringify(line) + "\n");
const once = (...lines: Line[]) => new Response(lines.map((l) => JSON.stringify(l) + "\n").join(""), { headers });
const refuse = (message: string, status = 400) => Response.json({ error: message }, { status });

/** The text pieces of a streamed Gemini reply. */
async function* gemini(text: string, mode: Mode, signal: AbortSignal) {
  const call = () => fetch("https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse", {
    method: "POST",
    headers: { "x-goog-api-key": process.env.GEMINI_API_KEY!, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      system_instruction: instructions(notes, mode),
      input: wrap(text, mode),
      stream: true,
      store: false,
      generation_config: { thinking_level: "minimal", max_output_tokens: 600 },
    }),
    signal,
  });
  let reply = await call();
  // Google is briefly overloaded now and then: one more try
  if (reply.status === 503) {
    await reply.body?.cancel();
    await new Promise((done) => setTimeout(done, 1000));
    signal.throwIfAborted();
    reply = await call();
  }
  if (!reply.ok || !reply.body) throw new Error(`gemini ${reply.status}`);
  let rest = "";
  for await (const chunk of reply.body.pipeThrough(new TextDecoderStream()) as unknown as AsyncIterable<string>) {
    rest += chunk;
    const lines = rest.split("\n");
    rest = lines.pop()!;
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      const event = JSON.parse(data);
      if (event.event_type === "error") throw new Error("gemini stream");
      if (event.event_type === "step.delta" && event.delta?.type === "text") yield event.delta.text as string;
    }
  }
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("Not allowed.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return refuse("Too long.", 413);

  let body: { mode?: unknown; text?: unknown };
  try {
    body = await request.json();
  } catch {
    return refuse("Send a question.");
  }
  const mode: Mode = body?.mode === "job" ? "job" : "question";
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return refuse("Send a question.");
  if (text.length > (mode === "job" ? MAX_JOB : MAX_QUESTION)) return refuse("Too long.", 413);

  const ready = prepared.find((s) => s.question.toLowerCase() === text.toLowerCase());
  if (ready) return once({ type: "sources", names: ready.sources }, { type: "text", text: ready.answer });

  if (NOT_SERVED.has(request.headers.get("x-vercel-ip-country") ?? "")) return once({ type: "fallback", reason: "region" });
  if (!process.env.GEMINI_API_KEY) return once({ type: "fallback", reason: "busy" });

  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const verdict = await allow(address);
  if (verdict !== "ok") return once({ type: "fallback", reason: verdict === "visitor" ? "visitor" : "busy" });

  const stop = new AbortController();
  const signal = AbortSignal.any([stop.signal, request.signal, AbortSignal.timeout(25_000)]);

  return new Response(
    new ReadableStream({
      async start(out) {
        let gate = sentenceGate("", 0);
        let head = "";
        let sources: string[] | null = null;
        let said = false;
        const say = (piece: string) => {
          if (!piece) return;
          if (!said) out.enqueue(encode({ type: "sources", names: sources! }));
          said = true;
          out.enqueue(encode({ type: "text", text: piece }));
        };
        try {
          for await (const piece of gemini(text, mode, signal)) {
            if (sources) say(gate.push(piece));
            else {
              head += piece;
              const cut = head.trimStart().indexOf("\n");
              if (cut < 0) continue;
              const start = head.trimStart();
              sources = readSources(start.slice(0, cut), names);
              // no real source means no answer
              if (!sources?.length) break;
              const cited = sectionText(notes, sources);
              gate = sentenceGate(mode === "job" ? `${cited}\n${text}` : cited, MAX_WORDS[mode], citedProjects(notes, sources));
              say(gate.push(start.slice(cut + 1)));
            }
            if (gate.full) break;
          }
          if (sources?.length) say(gate.end());
          if (!said) out.enqueue(encode({ type: "unknown" }));
        } catch (error) {
          console.error("ask:", error instanceof Error ? error.message : "failed");
          if (!said) out.enqueue(encode({ type: "fallback", reason: "busy" }));
        } finally {
          stop.abort();
          out.close();
        }
      },
      cancel: () => stop.abort(),
    }),
    { headers },
  );
}
