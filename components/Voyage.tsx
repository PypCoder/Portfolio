"use client";

import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import Reveal from "./Reveal";
import { timeline } from "@/lib/content";

// One sweeping trajectory, drawn as you scroll, with a flyby at each entry
const route = "M50 0 C50 6 78 8 78 17 C78 30 22 37 22 50 C22 63 78 70 78 83 C78 92 50 94 50 100";
const flybys = [{ x: 78, y: 17 }, { x: 22, y: 50 }, { x: 78, y: 83 }];

function Planet({ stop }: { stop: string }) {
  return (
    <svg viewBox="-40 -40 80 80" className="size-20" aria-hidden="true">
      {stop === "Jupiter" && (
        <g>
          <circle r="24" fill="#c9a27a" />
          <g stroke="#8a5a3c" strokeWidth="4" fill="none">
            <path d="M-22 -9H22M-24 3H24M-20 14H20" />
          </g>
          <ellipse cx="8" cy="9" rx="6" ry="3.5" fill="#b4532f" />
        </g>
      )}
      {stop === "Saturn" && (
        <g fill="none" stroke="#e3c58c">
          <circle r="18" fill="#d9bc83" stroke="none" />
          <ellipse rx="35" ry="9" strokeWidth="4" transform="rotate(-18)" />
          <ellipse rx="29" ry="7" strokeWidth="1" transform="rotate(-18)" />
        </g>
      )}
      {stop === "Interstellar space" && (
        // the probe itself: dish, bus and booms
        <g stroke="#f3efe8" strokeWidth="1.5" fill="none">
          <path d="M-18 -6C-10 14 10 14 18 -6Z" fill="#1b1d2b" />
          <path d="M0 -6V-20M-6 9H6V18H-6ZM-6 14L-32 24M6 14L34 2M-32 24l-4 6" />
          <circle cx="0" cy="-22" r="2" fill="#ffad5c" stroke="none" />
        </g>
      )}
    </svg>
  );
}

export default function Voyage() {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const trail = useRef<SVGSVGElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.75", "end 0.6"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!line.current || !probe.current || !trail.current) return;
    const at = line.current.getPointAtLength(p * line.current.getTotalLength());
    probe.current.style.left = `${at.x}%`;
    probe.current.style.top = `${at.y}%`;
    // the trajectory only ever heads downward, so revealing by height follows the probe
    trail.current.style.clipPath = `inset(0 0 ${100 - at.y}% 0)`;
  });

  return (
    <div ref={box} className="relative mt-14">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden size-full md:block" fill="none" aria-hidden="true">
        <path ref={line} d={route} stroke="var(--color-line)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg ref={trail} viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden size-full [clip-path:inset(0_0_100%_0)] motion-reduce:![clip-path:none] md:block" fill="none" aria-hidden="true">
        <path d={route} stroke="var(--color-accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span ref={probe} aria-hidden="true" className="absolute left-1/2 top-0 hidden size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_14px_4px_#ffad5c] motion-safe:md:block" />

      <ol className="relative">
        {timeline.map((t, i) => (
          <li key={t.title} className="relative flex items-center gap-5 py-5 md:block md:h-72 md:py-0">
            <span className="shrink-0 md:absolute md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2" style={{ left: `${flybys[i].x}%` }}>
              <Planet stop={t.stop} />
            </span>
            <div className={`md:absolute md:top-1/2 md:w-[46%] md:-translate-y-1/2 ${flybys[i].x > 50 ? "md:right-[34%] md:text-right" : "md:left-[34%]"}`}>
              <Reveal>
                <p className="text-xs text-accent">{t.when}</p>
                <h3 className="mt-2 font-display text-xl">{t.title}</h3>
                <p className="mt-1 text-sm text-muted">{t.where}</p>
              </Reveal>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
