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

/** All six machines. While they are on screen they take turns to run their check. */
function MachineRow({ items, onAsk }: { items: { slug: string; name: string; question: string }[]; onAsk: (question: string) => void }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const stages = [...list.querySelectorAll<HTMLElement>(".machine")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let minis: { set(v: number): void; destroy(): void }[] = [];
    let loading = false;
    let gone = false;
    let turn = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => {
      const m = minis[turn++ % minis.length];
      m?.set(1);
      timer = setTimeout(() => {
        m?.set(0);
        timer = setTimeout(next, 350);
      }, 1000);
    };
    const stop = () => {
      clearTimeout(timer);
      minis.forEach((m) => m.set(0));
    };
    const watch = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return stop();
      if (!loading) {
        loading = true;
        const { HL, mini } = await import("@/machines/generated");
        if (gone) return;
        HL.inject(document);
        minis = stages.map((stage, i) => mini.mount({ stage, svg: stage.querySelector("svg")!, read: { textContent: null }, which: items[i].slug }, 0));
      }
      clearTimeout(timer);
      if (!calm && minis.length) timer = setTimeout(next, 400);
    });
    watch.observe(list);
    return () => {
      gone = true;
      clearTimeout(timer);
      watch.disconnect();
      minis.forEach((m) => m.destroy());
    };
  }, [items]);
  return (
    <ul ref={row} className="machines">
      {items.map((m) => (
        <li key={m.slug}>
          <button type="button" onClick={() => onAsk(m.question)} >
            <span className="machine" data-hairline="" aria-hidden="true">
              <svg viewBox="0 0 100 100" />
            </span>
            <span className="sr-only">What is </span>
            {m.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

type Props = { starters: Starter[]; projects: { slug: string; name: string; question: string }[]; practice: string; places: Place[]; email: string };

export function Ask({ starters, projects, practice, places, email }: Props) {
  const [mode, setMode] = useState<"question" | "job">("question");
  const [text, setText] = useState("");
  const [log, setLog] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const count = useRef(0);
  const view = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const [tall, setTall] = useState<number>();

  useEffect(() => {
    // bring the newest question to the top of the panel, never scrolling the page
    const last = view.current?.lastElementChild as HTMLElement | null;
    if (log.length && last) view.current!.scrollTo({ top: last.offsetTop - 16 });
  }, [log]);

  async function ask(asked: string, as: "question" | "job") {
    const said = asked.trim();
    if (!said || busy) return;
    // the panel keeps its size when the widgets leave
    if (!log.length) setTall(view.current?.offsetHeight);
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
      <div ref={view} className="log" style={{ height: tall }} role="log" aria-label="Answers" tabIndex={0}>
        {log.length === 0 && (
          <div className="empty">
            <p>Pick a machine to hear about that project.</p>
            <MachineRow items={projects} onAsk={(q) => ask(q, "question")} />
            <ul className="facts">
              <li>
                <button type="button" onClick={() => ask("Is he available?", "question")}>
                  <strong>Can join now</strong>
                  <span>Internship or full-time</span>
                </button>
              </li>
              <li>
                <button type="button" onClick={() => ask(practice, "question")}>
                  <strong>365 days</strong>
                  <span>LeetCode badge</span>
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { setMode("job"); box.current?.focus(); }}>
                  <strong>Match a job</strong>
                  <span>Paste the description</span>
                </button>
              </li>
            </ul>
            <ul>
              {starters.filter((s) => s.question !== "Is he available?").map((s) => (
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
            ref={box}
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
