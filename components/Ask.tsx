"use client";

import { useEffect, useRef, useState } from "react";
import type { Starter } from "@/content/starters";

type Reason = "visitor" | "busy" | "region";
type Entry = { id: number; mode: "question" | "job"; asked: string; sources: string[]; text: string; state: "wait" | "type" | "done" | "unknown" | Reason };
type Place = { name: string; href: string; slug?: string };

const LIMIT = { question: 300, job: 3000 };
const SORRY: Record<Reason, string> = {
  visitor: "That's 10 questions this hour, which is the limit. These answers are ready without the chat:",
  busy: "The chat is resting right now. These answers are ready without it:",
  region: "The live chat isn't available in your country. These answers are ready:",
};

/** The machine of the project an answer came from, running its check. */
function SourceMachine({ slug }: { slug: string }) {
  const stage = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let gone = false;
    let destroy = () => {};
    import("@/machines/generated").then(({ HL, mini }) => {
      const svg = stage.current?.querySelector("svg");
      if (gone || !stage.current || !svg) return;
      HL.inject(document);
      const m = mini.mount({ stage: stage.current, svg, read: { textContent: null }, which: slug }, 0);
      const go = setTimeout(() => m.set(1), 250);
      const back = setTimeout(() => m.set(0), 1700);
      destroy = () => {
        clearTimeout(go);
        clearTimeout(back);
        m.destroy();
      };
    });
    return () => {
      gone = true;
      destroy();
    };
  }, [slug]);
  return (
    <span ref={stage} className="machine" data-hairline="" aria-hidden="true">
      <svg viewBox="0 0 100 100" />
    </span>
  );
}

export function Ask({ starters, places, email }: { starters: Starter[]; places: Place[]; email: string }) {
  const [mode, setMode] = useState<"question" | "job">("question");
  const [text, setText] = useState("");
  const [log, setLog] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const count = useRef(0);
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // bring the newest question to the top of the panel, never scrolling the page
    const last = view.current?.lastElementChild as HTMLElement | null;
    if (log.length && last) view.current!.scrollTo({ top: last.offsetTop - 16 });
  }, [log]);

  async function ask(asked: string, as: "question" | "job") {
    const said = asked.trim();
    if (!said || busy) return;
    const id = ++count.current;
    const patch = (change: (e: Entry) => Partial<Entry>) => setLog((all) => all.map((e) => (e.id === id ? { ...e, ...change(e) } : e)));
    setLog((all) => [...all, { id, mode: as, asked: said, sources: [], text: "", state: "wait" }]);
    setText("");
    setBusy(true);
    try {
      const reply = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: as, text: said }),
      });
      if (!reply.ok || !reply.body) throw new Error();
      const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      for (;;) {
        const { value, done } = await reader.read();
        rest += value ?? "";
        const lines = rest.split("\n");
        rest = lines.pop()!;
        for (const line of lines) {
          const part = JSON.parse(line);
          if (part.type === "sources") patch(() => ({ sources: part.names, state: "type" }));
          else if (part.type === "text") patch((e) => ({ text: e.text + part.text }));
          else if (part.type === "unknown") patch(() => ({ state: "unknown" }));
          else patch(() => ({ state: part.reason }));
        }
        if (done) break;
      }
      patch((e) => (e.state === "type" ? { state: "done" } : e.state === "wait" ? { state: "busy" } : {}));
    } catch {
      patch((e) => ({ state: e.text ? "done" : "busy" }));
    }
    setBusy(false);
  }

  const left = LIMIT[mode] - text.length;
  const mail = <a href={`mailto:${email}`}>{email}</a>;

  return (
    <div className="chat glow">
      <div ref={view} className="log" role="log" aria-label="Answers" tabIndex={0}>
        {log.length === 0 && (
          <div className="empty">
            <p>Pick a question, or type your own.</p>
            <ul>
              {starters.map((s) => (
                <li key={s.question}>
                  <button type="button" onClick={() => ask(s.question, "question")}>{s.question}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {log.map((e) => {
          const from = e.sources.map((n) => places.find((p) => p.name === n)).filter((p) => !!p);
          const machine = from.find((p) => p.slug)?.slug;
          return (
            <article key={e.id}>
              <p className="asked">{e.mode === "job" ? `Job description: ${e.asked.slice(0, 90)}${e.asked.length > 90 ? "…" : ""}` : e.asked}</p>
              <div className="answer">
                {machine && <SourceMachine slug={machine} />}
                <div>
                  {e.state === "wait" && <p className="wait">Checking the notes</p>}
                  {e.text && (
                    <p>
                      {e.text.split(/(?<=[.!?]) /).map((s, i) => (
                        <span key={i} className="sentence">{s} </span>
                      ))}
                    </p>
                  )}
                  {e.state === "unknown" && <p>That isn&apos;t in my notes about Satyam, so I won&apos;t guess. Ask him directly: {mail}.</p>}
                  {(e.state === "visitor" || e.state === "busy" || e.state === "region") && (
                    <>
                      <p>{SORRY[e.state]}</p>
                      <ul className="ready">
                        {starters.map((s) => (
                          <li key={s.question}>
                            <button type="button" onClick={() => ask(s.question, "question")}>{s.question}</button>
                          </li>
                        ))}
                      </ul>
                      <p>Or email {mail}.</p>
                    </>
                  )}
                  {from.length > 0 && e.state !== "wait" && (
                    <p className="from">
                      From{" "}
                      {from.map((p) => (
                        <a key={p.name} href={p.href}>{p.name}</a>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text, mode);
        }}
      >
        <fieldset>
          <legend className="sr-only">What are you sending?</legend>
          {(["question", "job"] as const).map((m) => (
            <label key={m}>
              <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => { setMode(m); setText((t) => t.slice(0, LIMIT[m])); }} />
              <span>{m === "question" ? "Question" : "Job description"}</span>
            </label>
          ))}
        </fieldset>
        <div className="compose">
          <label className="sr-only" htmlFor="ask-text">{mode === "question" ? "Your question" : "Paste a job description"}</label>
          <textarea
            id="ask-text"
            rows={mode === "question" ? 2 : 5}
            maxLength={LIMIT[mode]}
            value={text}
            placeholder={mode === "question" ? "Ask about a project, a skill or a decision" : "Paste a job description to see what matches and what's missing"}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && mode === "question") {
                e.preventDefault();
                ask(text, mode);
              }
            }}
            aria-describedby="ask-note"
          />
          <button className="btn primary" type="submit" disabled={busy || !text.trim()}>{busy ? "Checking" : "Ask"}</button>
        </div>
        <p id="ask-note" className="fine">
          {left < 60 ? `${left} characters left. ` : ""}Answers come from Satyam&apos;s own notes. Google may use what you type to improve its products, so leave out anything private.
        </p>
      </form>
    </div>
  );
}
