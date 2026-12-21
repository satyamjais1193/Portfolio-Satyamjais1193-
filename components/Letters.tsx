"use client";

import { useEffect, useRef } from "react";

/**
 * A line of display text. Its letters rise in the first time it is seen, and
 * lift towards the pointer. Without script or motion it is plain text.
 */
export function Letters({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.add("in");
      seen.disconnect();
    });
    seen.observe(el);

    const calm = matchMedia("(prefers-reduced-motion: reduce), (hover: none)");
    const letters = [...el.querySelectorAll<HTMLElement>(".letter")];
    const zone = el.parentElement!;
    let frame = 0;
    const move = (e: PointerEvent) => {
      if (calm.matches || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const boxes = letters.map((l) => l.getBoundingClientRect());
        letters.forEach((l, i) => {
          const b = boxes[i];
          const near = Math.max(0, 1 - Math.hypot(e.clientX - b.left - b.width / 2, (e.clientY - b.bottom + b.height / 2) * 0.7) / (b.height * 1.6));
          l.style.transform = near ? `translateY(${-near * 5}%) scaleY(${1 + near * near * 0.22})` : "";
        });
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      letters.forEach((l) => (l.style.transform = ""));
    };
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      seen.disconnect();
      leave();
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
    };
  }, []);

  const words = text.split(" ");
  const before = words.map((_, w) => words.slice(0, w).join("").length);
  return (
    <span ref={root} className="letters">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="word">
              {[...word].map((c, i) => (
                <span key={i} className="letter" style={{ "--i": before[w] + i } as React.CSSProperties}>
                  {c}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
