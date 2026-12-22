"use client";

import { useEffect, useRef, useState } from "react";
import { Letters } from "@/components/Letters";
import type { Scene } from "@/machines/generated";

export type SceneLayer = {
  id: string;
  name: string;
  tech: string[];
  line: string;
  url: string;
  where: string;
  check: boolean;
};

export type Slug = "tripmate" | "tubetutor" | "verity" | "interviewprepai" | "educonnect" | "eventora";

export type SceneProps = {
  slug: Slug;
  /** Where the machine sits against the words, so the scenes differ. */
  layout: "left" | "right";
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  problem: { title: string; story: string } | null;
  repo: string;
  live: string | null;
  layers: SceneLayer[];
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
// share of the scroll: held together, coming apart, then one layer at a time
const HOLD = 0.04;
const APART = 0.26;

/**
 * One project: the machine is held in view while scrolling pulls it apart and
 * then visits each layer. With reduced motion, a short screen or no script, it
 * is already apart and every layer is listed.
 */
export function ProjectScene(p: SceneProps) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const machine = useRef<Scene | null>(null);
  const [still, setStill] = useState(true);
  const [near, setNear] = useState(false);
  const [anchors, setAnchors] = useState<[number, number][]>([]);
  const [apart, setApart] = useState(true);
  const [active, setActive] = useState(-1);
  const beats = p.layers.length + (p.problem ? 1 : 0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 34rem)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // each machine loads only as its scene comes close
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          watch.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    if (section.current) watch.observe(section.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    let cleanup = () => {};

    (async () => {
      const [figures, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("@/machines/generated"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (gone || !section.current || !stage.current || !svg.current) return;
      gsap.registerPlugin(ScrollTrigger);
      figures.HL.inject(document);

      // the figure reports which layer the pointer is on
      const read = {
        set textContent(id: string | null) {
          const n = p.layers.findIndex((l) => l.id === id);
          if (n >= 0) setActive(n);
        },
        get textContent() {
          return null;
        },
      };
      const m = figures[p.slug].mount({ stage: stage.current, svg: svg.current, read }, still ? 1 : 0);
      machine.current = m;
      setAnchors(m.anchors);
      setApart(still);
      setActive(-1);

      const pull = { sep: 0 };
      const trigger = still
        ? null
        : ScrollTrigger.create({
            trigger: section.current,
            // below the link bar on narrow screens
            start: () => `top ${getComputedStyle(section.current!.firstElementChild!).top}`,
            end: "bottom bottom",
            onUpdate: ({ progress }) => {
              // eased towards the scroll, so a fast one still shows it coming apart
              const sep = clamp((progress - HOLD) / (APART - HOLD));
              gsap.to(pull, { sep, duration: 0.45, ease: "power3.out", overwrite: true, onUpdate: () => m.set(pull.sep) });
              setApart(sep > 0.95);
              const beat = progress < APART ? -1 : Math.floor(((progress - APART) / (1 - APART)) * beats);
              setActive(Math.min(beat, beats - 1));
            },
          });

      cleanup = () => {
        trigger?.kill();
        gsap.killTweensOf(pull);
        m.destroy();
        machine.current = null;
      };
    })();

    return () => {
      gone = true;
      cleanup();
    };
  }, [near, still, beats, p.slug, p.layers]);

  useEffect(() => {
    machine.current?.show(active < p.layers.length ? active : -1);
  }, [active, p.layers.length]);

  const layer = active >= 0 ? p.layers[active] : undefined;
  const onProblem = !!p.problem && active === p.layers.length;

  return (
    <section
      ref={section}
      id={p.slug}
      className={`scene scene-${p.layout} ${still ? "is-still" : ""}`}
      style={{ "--beats": beats } as React.CSSProperties}
      aria-labelledby={`${p.slug}-title`}
    >
      <div className="scene-view wrap">
        <header className="scene-head">
          <h2 id={`${p.slug}-title`}><Letters text={p.name} /></h2>
          <p className="kind" data-rise="">{p.kind}</p>
          <p className="lead" data-rise="">{p.summary}</p>
          <ul className="tech" data-rise="" aria-label={`Tech used in ${p.name}`}>
            {p.stack.map((t) => (
              <li key={t} className={layer?.tech.includes(t) ? "on" : ""}>{t}</li>
            ))}
          </ul>
          <div className="actions" data-rise="">
            {p.live && (
              <a className="btn primary" href={p.live} target="_blank" rel="noreferrer">
                Open live demo
              </a>
            )}
            <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
              Read the code
            </a>
          </div>
          {p.live && <p className="note" data-rise="">The demo can take a minute to wake.</p>}
        </header>

        <div
          className="scene-figure"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--mx", `${((e.clientX - b.left) / b.width - 0.5) * -22}px`);
            e.currentTarget.style.setProperty("--my", `${((e.clientY - b.top) / b.height - 0.5) * -16}px`);
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--mx");
            e.currentTarget.style.removeProperty("--my");
          }}
        >
          <div className="scene-frame">
            <div
              ref={stage}
              data-hairline=""
              aria-hidden="true"
              onClick={(e) => {
                // a mouse click on a part opens its file; touch only selects it
                if (layer && (e.nativeEvent as PointerEvent).pointerType === "mouse")
                  window.open(layer.url, "_blank", "noreferrer");
              }}
            >
              <svg ref={svg} viewBox="0 0 400 320" />
            </div>
            <noscript>
              <style>{".scene [data-hairline]{display:none}"}</style>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/machines/${p.slug}.svg`} alt="" width={400} height={320} />
            </noscript>
            <ul className={`tags ${apart ? "shown" : ""}`} aria-label={`Parts of ${p.name}`}>
              {anchors.map(([x, y], i) => (
                <li key={p.layers[i].id} style={{ left: `${Math.min(0.85, Math.max(0.15, x)) * 100}%`, top: `${y * 100}%` }}>
                  <a
                    href={p.layers[i].url}
                    target="_blank"
                    rel="noreferrer"
                    className={`${p.layers[i].check ? "check" : ""} ${active === i ? "on" : ""}`}
                    aria-label={`${p.layers[i].name}: open ${p.layers[i].where}`}
                    onFocus={() => {
                      machine.current?.set(1);
                      setApart(true);
                      setActive(i);
                    }}
                    onPointerEnter={() => setActive(i)}
                  >
                    <span>{p.layers[i].name}</span>
                    <small>{p.layers[i].tech.join(", ")}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="scene-beat">
          {layer ? (
            <div key={layer.id} className="beat">
              <h3 className={layer.check ? "check" : ""}>{layer.name}</h3>
              <p>{layer.line}</p>
              <p className="with">Uses {layer.tech.join(", ")}</p>
              <a href={layer.url} target="_blank" rel="noreferrer">
                Open {layer.where}
              </a>
            </div>
          ) : onProblem && p.problem ? (
            <div key="problem" className="beat">
              <h3>Hardest problem: {p.problem.title}</h3>
              <p>{p.problem.story}</p>
            </div>
          ) : (
            <div>
              <p>Scroll to take it apart.</p>
            </div>
          )}
        </div>

        <div className="scene-list">
          <ol>
            {p.layers.map((l) => (
              <li key={l.id}>
                <h3 className={l.check ? "check" : ""}>{l.name}</h3>
                <p>{l.line}</p>
                <p className="with">Uses {l.tech.join(", ")}</p>
                <a href={l.url} target="_blank" rel="noreferrer">
                  Open {l.where}
                </a>
              </li>
            ))}
          </ol>
          {p.problem && (
            <>
              <h3>Hardest problem: {p.problem.title}</h3>
              <p>{p.problem.story}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
