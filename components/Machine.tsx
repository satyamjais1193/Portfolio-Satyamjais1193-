"use client";

import { useEffect, useRef, useState } from "react";

const NAMES: Record<string, string> = {
  tripmate: "TripMate",
  tubetutor: "TubeTutor",
  verity: "Verity",
  interviewprepai: "InterviewPrepAI",
  educonnect: "EduConnect",
  eventora: "Eventora",
};

/** The six joined machines. The pointer lifts one and its checking part moves. */
export function HeroMachine({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [under, setUnder] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    let destroy = () => {};
    import("@/machines/generated").then(({ HL, hero }) => {
      if (gone || !stage.current || !svg.current) return;
      HL.inject(document);
      const read = {
        set textContent(value: string | null) {
          setUnder(value ? (NAMES[value] ?? null) : null);
        },
        get textContent() {
          return null;
        },
      };
      destroy = hero.mount({ stage: stage.current, svg: svg.current, read }, hero.range[1]).destroy;
    });
    return () => {
      gone = true;
      destroy();
    };
  }, []);

  return (
    <figure className={className}>
      <div
        ref={stage}
        data-hairline=""
        role="img"
        aria-label="System diagram: six machines, one for each project, locked together. In each one the checking part is coloured."
      >
        <svg ref={svg} viewBox="0 0 400 320" />
      </div>
      <noscript>
        <style>{".studio [data-hairline]{display:none}"}</style>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/machines/hero.svg" alt="Six joined machines, one for each project." width={400} height={320} />
      </noscript>
      <figcaption aria-live="polite">{under ?? "Coloured parts do the checking."}</figcaption>
    </figure>
  );
}
