"use client";

import { useEffect, useRef } from "react";

const ROW = 24;
const EDGE = 20;
const SMALL = 0.56;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/**
 * Section links down the right edge. Names of sections still to come wait at
 * the bottom; as a section scrolls in, its name turns, rides up beside it and
 * lands large at the top; finished names shrink into the stack above.
 * On narrow screens it is a bar of links. Without motion it is a plain list.
 */
export function SectionRail({ sections }: { sections: { id: string; name: string }[] }) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = nav.current;
    if (!root) return;
    const links = [...root.querySelectorAll<HTMLAnchorElement>("ol a")];
    const targets = sections.map((s) => document.getElementById(s.id));
    const marker = root.querySelector<HTMLElement>(".rail-marker");
    const wide = window.matchMedia("(min-width: 75rem) and (min-height: 40rem)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const n = links.length;

    let live = false;
    let current = -1;
    let frame = 0;
    // for each name: its width, and each letter with its distance from the end
    let names: { box: HTMLElement; width: number; letters: { el: HTMLElement; d: number }[] }[] = [];
    let stops: number[] = [];

    const measure = () => {
      live = wide.matches && !calm.matches;
      root.classList.toggle("is-live", live);
      const last = document.documentElement.scrollHeight - innerHeight;
      const bar = wide.matches ? 0 : root.offsetHeight;
      // short sections at the end never reach the top, so they arrive early
      stops = targets.map((t, i) =>
        t ? Math.min(t.getBoundingClientRect().top + scrollY - bar, last - (n - 1 - i) * 160) : 0,
      );
      names = links.map((a) => {
        const box = a.firstElementChild as HTMLElement;
        const width = box.offsetWidth;
        const letters = [...box.children].map((c) => {
          const el = c as HTMLElement;
          return { el, d: width - el.offsetLeft - el.offsetWidth / 2 };
        });
        return { box, width, letters };
      });
      if (!live) {
        links.forEach((a) => a.removeAttribute("style"));
        names.forEach(({ box, letters }) => {
          box.removeAttribute("style");
          letters.forEach(({ el }) => el.removeAttribute("style"));
        });
      }
      draw();
    };

    const draw = () => {
      frame = 0;
      const h = innerHeight;
      const y = scrollY;
      const now = Math.max(0, stops.findLastIndex((s, i) => y >= s - Math.min(h * 0.3, (s - (stops[i - 1] ?? 0)) / 2)));
      if (now !== current) {
        current = now;
        links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        if (!wide.matches) {
          const a = links[now];
          root.scrollTo({ left: a.offsetLeft - (root.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
        }
      }
      if (!live) return;

      const total = document.documentElement.scrollHeight - h;
      if (marker) marker.style.transform = `translateY(${(total > 0 ? y / total : 0) * (h - 24)}px)`;

      const slots = stops.map((s, i) => {
        const top = EDGE + i * ROW;
        const bottom = h - EDGE - (n - i) * ROW;
        const at = i === 0 ? top : Math.min(bottom, Math.max(top, s - y));
        return { top, bottom, at, big: ease((260 - (at - top)) / 260) };
      });
      slots.forEach(({ top, bottom, at, big }, i) => {
        const next = slots[i + 1]?.big ?? 0;
        const size = big * (1 - next);
        const { box, width, letters } = names[i];
        const left = bottom - at;
        const toGo = at - top;
        links[i].style.transform = `translateY(${at + size * 10}px)`;
        links[i].style.opacity = i === 0 ? String(clamp(y / 240)) : "1";
        links[i].style.visibility = i === 0 && y < 8 ? "hidden" : "visible";
        box.style.transform = `scale(${SMALL + (1 - SMALL) * size})`;
        for (const { el, d } of letters) {
          const turn = Math.min(ease((left - d * 0.5) / 110), ease((toGo - (width - d) * 0.5) / 110));
          el.style.transform = turn ? `translate(${turn * (d - 14)}px, ${turn * d}px) rotate(${turn * -90}deg)` : "";
        }
      });
    };

    const queue = () => {
      frame ||= requestAnimationFrame(draw);
    };
    measure();
    document.fonts.ready.then(measure);
    // scenes change height when they switch to their still version
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    calm.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", measure);
      calm.removeEventListener("change", measure);
    };
  }, [sections]);

  return (
    <nav ref={nav} className="rail" aria-label="Sections">
      <span className="rail-marker" aria-hidden="true" />
      <ol>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-label={s.name}>
              <span aria-hidden="true">
                {[...s.name].map((c, i) => (
                  <span key={i}>{c === " " ? "\u00a0" : c}</span>
                ))}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
