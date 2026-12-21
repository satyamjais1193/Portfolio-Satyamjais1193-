"use client";

import { useEffect, useRef } from "react";

const ROW = 24;
const EDGE = 22;
const PAD = 40;
/** Ruler spacing: pixels for one percent of the page while reading. */
const ZOOM = 84;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/**
 * Section links down the right edge, beside a ruler of the page. Names still to
 * come wait at the bottom; as a section scrolls in, its name turns, rides up
 * beside it and lands large at the top; finished names shrink into the stack.
 * Pointing at the ruler zooms it out to the whole page and spreads the names to
 * where their sections are; press or drag to go there.
 * On narrow screens it is a bar of links. Without motion it is a plain list.
 */
export function SectionRail({ sections }: { sections: { id: string; name: string }[] }) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = nav.current;
    const ruler = root?.querySelector("canvas");
    const ink = ruler?.getContext("2d");
    if (!root || !ruler || !ink) return;
    const links = [...root.querySelectorAll<HTMLAnchorElement>("ol a")];
    const targets = sections.map((s) => document.getElementById(s.id));
    const wide = matchMedia("(min-width: 75rem) and (min-height: 40rem)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const n = links.length;

    let live = false;
    let current = -1;
    let frame = 0;
    let last = 0;
    const wrote = new WeakMap<HTMLElement, string>();
    const place = (el: HTMLElement, value: string) => {
      if (wrote.get(el) === value) return;
      wrote.set(el, value);
      el.style.transform = value;
    };
    let glide = scrollY; // the page position, eased, so a fast scroll still reads as travel
    let spread = 0;
    let pointing = false;
    let dragging = false;
    let small = 0.5;
    let names: { box: HTMLElement; width: number; letters: { el: HTMLElement; d: number }[] }[] = [];
    let stops: number[] = [];
    let colors = { line: "", text: "", ink: "" };
    let font = "";

    const total = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

    const measure = () => {
      live = wide.matches && !calm.matches;
      root.classList.toggle("is-live", live);
      const bar = wide.matches ? 0 : root.offsetHeight;
      const end = total();
      // short sections at the end never reach the top, so they arrive early
      stops = targets.map((t, i) => (t ? Math.min(t.getBoundingClientRect().top + scrollY - bar, end - (n - 1 - i) * 160) : 0));
      names = links.map((a) => {
        const box = a.firstElementChild as HTMLElement;
        const width = box.offsetWidth;
        const letters = [...box.children].map((c) => {
          const el = c as HTMLElement;
          return { el, d: width - el.offsetLeft - el.offsetWidth / 2 };
        });
        return { box, width, letters };
      });
      if (live) {
        const css = getComputedStyle(root);
        small = 15 / parseFloat(getComputedStyle(links[0]).fontSize);
        colors = { line: css.getPropertyValue("--color-line-soft"), text: css.getPropertyValue("--color-muted"), ink: css.getPropertyValue("--color-ink") };
        font = `500 11px ${getComputedStyle(ruler).fontFamily}`;
        const dpr = Math.min(2, devicePixelRatio);
        ruler.width = ruler.clientWidth * dpr;
        ruler.height = ruler.clientHeight * dpr;
        ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else {
        links.forEach((a) => a.removeAttribute("style"));
        names.forEach(({ box, letters }) => {
          wrote.delete(links[names.findIndex((n) => n.box === box)]);
          wrote.delete(box);
          box.removeAttribute("style");
          letters.forEach(({ el }) => {
            wrote.delete(el);
            el.removeAttribute("style");
          });
        });
      }
      queue();
    };

    const drawRuler = (h: number, done: number, full: number) => {
      const w = ruler.clientWidth;
      const mark = PAD + done * (h - 2 * PAD);
      const step = Math.exp(mix(Math.log(ZOOM), Math.log(full), spread));
      ink.clearRect(0, 0, w, h);
      ink.font = font;
      ink.textAlign = "right";
      ink.textBaseline = "middle";
      for (let p = 0; p <= 100; p++) {
        const y = mark + (p - done * 100) * step;
        if (y < -10 || y > h + 10) continue;
        const five = p % 5 === 0;
        ink.fillStyle = five ? colors.text : colors.line;
        ink.fillRect(w - (five ? 22 : 10), Math.round(y), five ? 22 : 10, 1);
        if (five && Math.abs(y - mark) > 14) ink.fillText(String(p), w - 28, y);
      }
      ink.fillStyle = colors.ink;
      ink.fillRect(w - 34, Math.round(mark) - 1, 34, 2);
      ink.fillText(`${Math.round(done * 100)}%`, w - 38, mark);
    };

    const draw = (time: number) => {
      frame = 0;
      const h = innerHeight;
      const now = Math.max(0, stops.findLastIndex((s, i) => scrollY >= s - Math.min(h * 0.3, (s - (stops[i - 1] ?? 0)) / 2)));
      if (now !== current) {
        current = now;
        links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        if (!wide.matches) {
          const a = links[now];
          root.scrollTo({ left: a.offsetLeft - (root.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
        }
      }
      if (!live) return;

      const dt = Math.min(50, time - last || 16);
      last = time;
      const gap = scrollY - glide;
      glide = Math.abs(gap) < 0.5 ? scrollY : glide + gap * (1 - Math.exp(-dt / 70));
      const want = pointing || dragging ? 1 : 0;
      spread = Math.abs(want - spread) < 0.004 ? want : spread + (want - spread) * (1 - Math.exp(-dt / 90));

      const y = glide;
      const end = total();
      drawRuler(h, clamp(y / end), (h - 2 * PAD) / 100);

      // where the names go while the ruler shows the whole page
      const map = stops.map((s) => PAD + clamp(s / end) * (h - 2 * PAD) - ROW / 2);
      for (let i = 1; i < n; i++) map[i] = Math.max(map[i], map[i - 1] + ROW);
      for (let i = n - 1, floor = h - EDGE; i >= 0; i--) floor = map[i] = Math.min(map[i], floor - ROW);

      const slots = stops.map((s, i) => {
        const top = EDGE + i * ROW;
        const bottom = h - EDGE - (n - i) * ROW;
        const at = i === 0 ? top : Math.min(bottom, Math.max(top, s - y));
        return { top, bottom, at, big: ease((300 - (at - top)) / 300) };
      });
      slots.forEach(({ top, bottom, at, big }, i) => {
        const size = big * (1 - (slots[i + 1]?.big ?? 0));
        const { box, width, letters } = names[i];
        const left = bottom - at;
        const toGo = at - top;
        const shown = Math.max(i === 0 ? clamp(y / 240) : 1, spread);
        place(links[i], `translateY(${mix(at + size * 20, map[i], spread).toFixed(1)}px)`);
        if (i === 0) {
          links[0].style.opacity = String(shown);
          links[0].style.visibility = shown < 0.05 ? "hidden" : "visible";
        }
        place(box, `scale(${mix(mix(small, 1, size), small * (i === current ? 1.35 : 1), spread).toFixed(3)})`);
        for (const { el, d } of letters) {
          const turn = Math.min(ease((left - d * 0.4) / 110), ease((toGo - (width - d) * 0.4) / 110)) * (1 - spread);
          place(el, turn > 0.001 ? `translate(${(turn * (d - 14)).toFixed(1)}px, ${(turn * d).toFixed(1)}px) rotate(${(turn * -90).toFixed(1)}deg)` : "");
        }
      });
      if (glide !== scrollY || spread !== want) queue();
    };

    const queue = () => {
      if (frame) return;
      if (performance.now() - last > 100) last = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    };

    // a click on a section link travels there; the keyboard jumps
    const travel = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target || !e.detail || calm.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      history.pushState(null, "", link.hash);
      target.scrollIntoView({ behavior: "smooth" });
    };
    const go = (e: PointerEvent) => {
      const at = clamp((e.clientY - PAD) / (innerHeight - 2 * PAD));
      scrollTo({ top: at * total(), behavior: "instant" });
    };
    const on = () => {
      pointing = true;
      queue();
    };
    const off = () => {
      pointing = false;
      queue();
    };
    const press = (e: PointerEvent) => {
      dragging = true;
      ruler.setPointerCapture(e.pointerId);
      go(e);
    };
    const drag = (e: PointerEvent) => dragging && go(e);
    const drop = () => {
      dragging = false;
      queue();
    };

    measure();
    document.fonts.ready.then(measure);
    // scenes change height when they switch to their still version
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    document.addEventListener("click", travel);
    calm.addEventListener("change", measure);
    ruler.addEventListener("pointerenter", on);
    ruler.addEventListener("pointerleave", off);
    ruler.addEventListener("pointerdown", press);
    ruler.addEventListener("pointermove", drag);
    ruler.addEventListener("pointerup", drop);
    ruler.addEventListener("pointercancel", drop);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", measure);
      document.removeEventListener("click", travel);
      calm.removeEventListener("change", measure);
      ruler.removeEventListener("pointerenter", on);
      ruler.removeEventListener("pointerleave", off);
      ruler.removeEventListener("pointerdown", press);
      ruler.removeEventListener("pointermove", drag);
      ruler.removeEventListener("pointerup", drop);
      ruler.removeEventListener("pointercancel", drop);
    };
  }, [sections]);

  return (
    <nav ref={nav} className="rail" aria-label="Sections">
      <canvas className="ruler" aria-hidden="true" />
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
