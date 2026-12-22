"use client";

import { useEffect, useRef } from "react";

const PRESS = "a, button, label, .chip, [data-glide]";

/**
 * Page-wide motion. Anything marked data-rise comes up the first time it is
 * seen. With a mouse, a ring follows the pointer, a patch of grid lights up
 * around it, .glow borders brighten near it and buttons lean towards it.
 * None of it carries information, and none runs with reduced motion.
 */
export function Motion() {
  const ring = useRef<HTMLDivElement>(null);
  const patch = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).style.setProperty("--rise", `${Math.min(n++, 8) * 60}ms`);
          e.target.classList.add("in");
          seen.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll("[data-rise]").forEach((el) => seen.observe(el));

    const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const dot = ring.current!;
    const grid = patch.current!;
    let frame = 0;
    let last = 0;
    let x = 0, y = 0, rx = 0, ry = 0, awake = false;
    let glow: HTMLElement | null = null;
    let lean: HTMLElement | null = null;

    const draw = (now: number) => {
      const dt = Math.min(50, now - last || 16);
      last = now;
      const k = 1 - Math.exp(-dt / 65);
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      const gx = Math.round(rx), gy = Math.round(ry);
      dot.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`;
      grid.style.transform = `translate(${gx - 180}px, ${gy - 180}px)`;
      // the grid itself stays put while the lit patch moves over it
      grid.style.backgroundPosition = `${-(gx - 180) % 24}px ${-(gy - 180) % 24}px`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const drop = () => {
      if (lean) lean.style.translate = "";
      lean = null;
    };
    const move = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!awake) {
        awake = true;
        rx = x;
        ry = y;
        document.documentElement.classList.add("has-pointer");
      }
      const on = e.target as Element;
      dot.classList.toggle("wide", !!on.closest?.(PRESS));
      const card = on.closest?.<HTMLElement>(".glow") ?? null;
      if (glow !== card) glow?.classList.remove("lit");
      glow = card;
      if (card) {
        const b = card.getBoundingClientRect();
        card.classList.add("lit");
        card.style.setProperty("--cx", `${x - b.left}px`);
        card.style.setProperty("--cy", `${y - b.top}px`);
      }
      const button = on.closest?.<HTMLElement>(".btn") ?? null;
      if (button !== lean) drop();
      if (button) {
        const b = button.getBoundingClientRect();
        lean = button;
        button.style.translate = `${((x - b.left) / b.width - 0.5) * 8}px ${((y - b.top) / b.height - 0.5) * 6}px`;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const out = () => {
      awake = false;
      document.documentElement.classList.remove("has-pointer");
      glow?.classList.remove("lit");
      drop();
    };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <div className="pointer" aria-hidden="true">
      <div ref={patch} className="patch" />
      <div ref={ring} className="ring" />
    </div>
  );
}
