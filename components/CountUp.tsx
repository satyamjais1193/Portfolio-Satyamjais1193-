"use client";

import { useEffect, useRef } from "react";

/** Counts up to a number when first seen. The page always holds the real one. */
export function CountUp({ value, after = "" }: { value: number; after?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = (v: number) => (node.textContent = Math.round(v).toLocaleString("en-US", { useGrouping: value > 9999 }) + after);
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        show(value * (1 - Math.pow(1 - t, 4)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    seen.observe(node);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      show(value);
    };
  }, [value, after]);
  return <span ref={el}>{value.toLocaleString("en-US", { useGrouping: value > 9999 }) + after}</span>;
}
