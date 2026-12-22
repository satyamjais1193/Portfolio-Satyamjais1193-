"use client";

import { useEffect, useRef, useState } from "react";
import { tech } from "@/content/tech";
import type { Mounted } from "@/machines/generated";

const TAU = Math.PI * 2;
const START = -Math.PI / 2 + 0.45;
const CELLS = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
// one tile step in the locked block, as a share of a tile's drawn size (T * S * cos 45, in a 100 box)
const STEP = 0.4424;
const TAIL = 14;

const chipAngle = (j: number) => START + (TAU * (j + 0.5)) / tech.length;

const out = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

/**
 * The hero's machines. They start locked as one block, break apart into an
 * orbit round the name, and a scanner travels the orbit: each machine runs its
 * check as the scanner passes. Each one links to its project. The tech Satyam
 * works with rides a second ring outside it, turning the other way: point at a
 * tile to see which projects use it.
 */
export function Orbit({ machines }: { machines: { slug: string; name: string; stack: string[] }[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const hold = useRef(false);

  useEffect(() => {
    hold.current = paused;
  }, [paused]);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const tiles = [...root.querySelectorAll<HTMLElement>(".tile")];
    const chips = [...root.querySelectorAll<HTMLElement>(".chip")];
    const tail = [...root.querySelectorAll<SVGPathElement>(".scanner path")];
    const minis: Mounted[] = [];
    const checks: ReturnType<typeof setTimeout>[] = [];
    let gone = false;
    let frame = 0;
    let w = 0, h = 0, rx = 0, ry = 0, size = 0, ox = 0, oy = 0, edge = 0;
    let theta = 0, scan = START - 0.6, speed = 1;
    let last = 0, born = 0;
    let over = -1;
    let seen = true;
    const aim = [0, 0], at = [0, 0];
    const grow = machines.map(() => 1);
    const hop = chips.map(() => 0);
    let chipOver = -1;

    const measure = () => {
      w = root.clientWidth;
      h = root.clientHeight;
      const css = getComputedStyle(root);
      rx = (parseFloat(css.getPropertyValue("--rx")) / 100) * w;
      ry = (parseFloat(css.getPropertyValue("--ry")) / 100) * h;
      ox = (parseFloat(css.getPropertyValue("--ox")) / 100) * w;
      oy = (parseFloat(css.getPropertyValue("--oy")) / 100) * h;
      size = tiles[0].offsetWidth;
      // on phones the tech tiles stop at the edge of the screen
      edge = (w - chips[0].offsetWidth) / 2 - 3;
    };

    const check = (i: number) => {
      minis[i]?.set(1);
      clearTimeout(checks[i]);
      checks[i] = setTimeout(() => over !== i && minis[i]?.set(0), 1100);
    };

    const draw = (now: number) => {
      frame = 0;
      const dt = Math.min(50, now - last || 16);
      last = now;
      born ||= now;
      const age = now - born;
      const still = hold.current || over >= 0 || chipOver >= 0;
      speed += ((still ? 0 : 1) - speed) * Math.min(1, dt / 180);
      const open = age > 1500;
      if (open) theta += (dt / 110000) * TAU * speed;
      const before = scan;
      if (open) scan += (dt / 13000) * TAU * speed;
      at[0] += (aim[0] - at[0]) * Math.min(1, dt / 160);
      at[1] += (aim[1] - at[1]) * Math.min(1, dt / 160);
      // the orbit opens as the hero scrolls away
      const wide = 1 + Math.min(1, scrollY / h) * 0.45;

      tiles.forEach((tile, i) => {
        const a = START + (i / 6) * TAU + theta;
        const [col, row] = CELLS[i];
        const k = out((age - 520 - i * 55) / 1100);
        const lx = (col - row - 0.5) * STEP * size, ly = (col + row - 1.5) * STEP * 0.5 * size;
        const depth = 0.6 + (i % 3) * 0.35;
        const px = Math.cos(a) * rx * wide + at[0] * depth, py = Math.sin(a) * ry * wide + at[1] * depth;
        grow[i] += ((over === i ? 1.22 : 1) - grow[i]) * Math.min(1, dt / 110);
        const s = grow[i] * (1.15 - 0.15 * k);
        tile.style.transform = `translate(-50%, -50%) translate(${(lx * 1.15 * (1 - k) + px * k).toFixed(2)}px, ${(ly * 1.15 * (1 - k) + py * k).toFixed(2)}px) scale(${s.toFixed(3)})`;
        tile.style.opacity = String(Math.min(1, age / 300));
        const gap = (((a - before) % TAU) + TAU) % TAU;
        if (open && gap < scan - before) check(i);
      });

      chips.forEach((chip, j) => {
        const a = chipAngle(j) - theta * 0.8;
        const k = out((age - 760 - j * 45) / 1000);
        const gap = (((a - before) % TAU) + TAU) % TAU;
        if (open && gap < scan - before) hop[j] = 1;
        hop[j] = Math.max(chipOver === j ? 1 : 0, hop[j] - dt / 700);
        const lift = Math.sin(Math.min(1, hop[j]) * Math.PI * 0.5);
        const x = Math.max(-edge, Math.min(edge, Math.cos(a) * ox * wide + at[0] * 0.8)) * k, y = (Math.sin(a) * oy * wide + at[1] * 0.8) * k;
        chip.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}px, ${(y - lift * 10).toFixed(2)}px) scale(${(k * (1 + lift * 0.18)).toFixed(3)})`;
      });

      tail.forEach((path, n) => {
        const p = (t: number) => `${(w / 2 + Math.cos(t) * rx * wide + at[0] * 0.3).toFixed(1)} ${(h / 2 + Math.sin(t) * ry * wide + at[1] * 0.3).toFixed(1)}`;
        const t = scan - (n + 1) * 0.045;
        path.setAttribute("d", `M${p(t)}L${p(t + 0.024)}L${p(t + 0.048)}`);
      });
      if (age < 2200) root.style.setProperty("--open", out((age - 700) / 1200).toFixed(3));
      if (seen && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (gone || calm.matches || frame || !seen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      wake();
    });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim[0] = (e.clientX / innerWidth - 0.5) * -46;
      aim[1] = (e.clientY / innerHeight - 0.5) * -34;
    };
    /** Dims whatever has nothing to do with the tile under the pointer. */
    const relate = (uses: ((i: number) => boolean) | null, rides: ((j: number) => boolean) | null) => {
      tiles.forEach((t, i) => t.classList.toggle("dim", !!uses && !uses(i)));
      chips.forEach((c, j) => c.classList.toggle("dim", !!rides && !rides(j)));
    };
    const chipIn = (e: Event) => {
      chipOver = chips.indexOf(e.currentTarget as HTMLElement);
      relate((i) => machines[i].stack.includes(tech[chipOver].name), (j) => j === chipOver);
    };
    const chipOut = () => {
      chipOver = -1;
      relate(null, null);
    };
    const enter = (e: Event) => {
      over = tiles.indexOf(e.currentTarget as HTMLElement);
      const mine = over;
      relate((i) => i === mine, (j) => machines[mine].stack.includes(tech[j].name));
      minis[over]?.set(1);
    };
    const leave = () => {
      minis[over]?.set(0);
      over = -1;
      relate(null, null);
    };
    const size_ = new ResizeObserver(measure);

    import("@/machines/generated").then(async ({ HL, mini }) => {
      if (gone) return;
      HL.inject(document);
      // one machine per task, so the page answers touches in between
      for (const [i, tile] of tiles.entries()) {
        const svg = tile.querySelector("svg")!;
        minis[i] = mini.mount({ stage: tile, svg, read: { textContent: null }, which: machines[i].slug }, 0);
        await new Promise((next) => setTimeout(next));
        if (gone) return;
      }
      measure();
      size_.observe(root);
      watch.observe(root);
      if (calm.matches) {
        root.classList.add("is-calm");
        return;
      }
      wake();
    });
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    for (const chip of chips) {
      chip.addEventListener("pointerenter", chipIn);
      chip.addEventListener("pointerleave", chipOut);
    }
    for (const tile of tiles) {
      tile.addEventListener("pointerenter", enter);
      tile.addEventListener("focus", enter);
      tile.addEventListener("pointerleave", leave);
      tile.addEventListener("blur", leave);
    }
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      size_.disconnect();
      checks.forEach(clearTimeout);
      minis.forEach((m) => m.destroy());
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wake);
      for (const chip of chips) {
        chip.removeEventListener("pointerenter", chipIn);
        chip.removeEventListener("pointerleave", chipOut);
      }
      for (const tile of tiles) {
        tile.removeEventListener("pointerenter", enter);
        tile.removeEventListener("focus", enter);
        tile.removeEventListener("pointerleave", leave);
        tile.removeEventListener("blur", leave);
      }
    };
  }, [machines]);

  return (
    <div ref={stage} className="orbit">
      <svg className="rings" aria-hidden="true">
        <ellipse className="ring" />
        <ellipse className="ring outer" />
        <g className="scanner">
          {Array.from({ length: TAIL }, (_, i) => (
            <path key={i} style={{ opacity: 1 - i / TAIL }} />
          ))}
        </g>
      </svg>
      {tech.map((t, j) => (
        <span key={t.name} className="chip" aria-hidden="true" style={{ "--a": `${chipAngle(j).toFixed(4)}rad` } as React.CSSProperties}>
          <svg viewBox="0 0 100 78">
            <path className="side" d="M5 32v14L50 69 95 46V32" />
            <path className="top" d="M50 9 95 32 50 55 5 32Z" />
            <path className="logo" transform="matrix(1.17 .598 -1.17 .598 50 17.6)" d={t.path} />
          </svg>
          <span>{t.name}</span>
        </span>
      ))}
      {machines.map((m, i) => (
        <a
          key={m.slug}
          href={`#${m.slug}`}
          className="tile"
          data-hairline=""
          style={{ "--a": `${(START + (i / 6) * TAU).toFixed(4)}rad`, zIndex: CELLS[i][0] + CELLS[i][1] } as React.CSSProperties}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true" />
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/machines/mini-${m.slug}.svg`} alt="" width={100} height={100} />
          </noscript>
          <span>{m.name}</span>
        </a>
      ))}
      <button type="button" className="hold" onClick={() => setPaused((p) => !p)}>
        {paused ? "Play motion" : "Pause motion"}
      </button>
    </div>
  );
}
