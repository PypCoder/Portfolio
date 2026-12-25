"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import WakeSky from "./WakeSky";
import { skills } from "@/lib/content";

const all = skills.flatMap((g) => g.items.map((s) => ({ ...s, group: g.group })));

// desktop positions: left to right along the wake, scattered across four lanes (rem from the path)
const lanes = [-5.5, 2, -2.5, 5];
const x = (i: number) => 5 + (i / (all.length - 1)) * 72;
const spans = skills.map((g) => {
  const first = all.findIndex((s) => s.group === g.group);
  return { name: g.group, from: x(first), to: x(first + g.items.length - 1) };
});

// Not a live feed: RBH-1's estimated speed (about 954 km/s) times the seconds since the page opened
function Travelled() {
  const out = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const id = setInterval(() => {
      if (out.current) out.current.textContent = Math.round((performance.now() / 1000) * 954).toLocaleString("en-US");
    }, 250);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      Since you arrived, this black hole has moved about <span ref={out} className="tabular-nums text-accent">0</span> km.
    </>
  );
}

// RBH-1: a runaway black hole, the gas it drags behind it, and the skills born there
export default function Wake() {
  const [picked, setPicked] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.3 });

  return (
    <div ref={box} className="relative mt-10 overflow-x-clip pb-36 pl-6 pr-4 lg:h-[34rem] lg:select-none lg:p-0">
      <WakeSky />
      {/* the stars ride the current; names and hit areas never move */}
      <style>{`
        @keyframes ride { 0%, 100% { translate: -3px 0 } 25% { translate: 0 -4px } 50% { translate: 3px 0 } 75% { translate: 0 4px } }
        @keyframes stream { from { translate: 0 0; opacity: 0 } 25% { opacity: 1 } to { translate: -2.5rem 0; opacity: 0 } }
      `}</style>

      {/* what you are looking at */}
      <div className="pointer-events-none absolute inset-0 hidden text-xs text-muted lg:block">
        {spans.map((s, i) => (
          <div key={s.name} className="absolute top-12 border-x border-t border-line pt-2 text-center" style={{ left: `${s.from - 1.5}%`, width: `${s.to - s.from + 3}%`, height: "0.75rem" }}>
            <span className={`absolute inset-x-0 -top-6 whitespace-nowrap ${i % 2 ? "text-ink" : "text-accent"}`}>{s.name}</span>
          </div>
        ))}
        <p className="absolute left-[86%] top-[calc(50%-12rem)] -translate-x-1/2 text-center">
          <span className="block text-ink">Bow shock</span>954 km/s
        </p>
        <p className="absolute left-[86%] top-[calc(50%+10.5rem)] -translate-x-1/2 whitespace-nowrap text-center">
          <span className="block text-ink">Black hole</span>10 million suns
        </p>
        <div className="absolute bottom-12 left-[5%] right-[14%] border-t border-dashed border-line">
          <p className="mx-auto -mt-2 w-max bg-bg px-3">200,000 light-years of newborn stars</p>
        </div>
        <p className="absolute inset-x-0 bottom-3 text-center">
          <Travelled /> <span className="motion-reduce:hidden">Move to steer it, hold to boost.</span>
        </p>
      </div>

      <ul className="relative space-y-1 lg:static lg:space-y-0">
        {all.map((s, i) => {
          const on = picked === s.name;
          const above = lanes[i % 4] > 3; // the lowest lane is the only one short of room underneath
          return (
            <li key={s.name} className="relative lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:size-0" style={{ ["--x" as string]: `${x(i)}%`, ["--y" as string]: `calc(50% + ${lanes[i % 4]}rem)` }}>
              {/* stars ignite nearest the hole first */}
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0 }}
                animate={seen ? { opacity: 1, scale: 1 } : undefined}
                transition={{ delay: (all.length - i) * 0.03, type: "spring", stiffness: 260, damping: 18 }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(s.name)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setPicked("")}
                onFocus={() => setPicked(s.name)}
                onBlur={() => setPicked("")}
                onClick={() => setPicked(s.name)}
                onKeyDown={(e) => e.key === "Escape" && setPicked("")}
                aria-describedby={on ? "star-note" : undefined}
                className="group flex items-center gap-4 py-1.5 lg:absolute lg:-left-12 lg:-top-3 lg:w-24 lg:flex-col lg:gap-1 lg:py-0"
              >
                {/* a negative delay sets each star at its own point in the wave, which travels away from the hole */}
                <span
                  className="relative -ml-2 shrink-0 group-hover:[animation-play-state:paused] motion-safe:animate-[ride_5s_ease-in-out_infinite] lg:ml-0"
                  style={{ animationDelay: `${-(5 - ((all.length - i) % 8) * 0.625)}s` }}
                >
                  {/* light shed downstream */}
                  <span aria-hidden="true" className="absolute right-1/2 top-1/2 hidden h-px w-10 bg-gradient-to-l from-[#cfe0ff] to-transparent opacity-50 lg:block" />
                  <span aria-hidden="true" className="absolute right-1/2 top-1/2 -mt-px hidden size-0.5 rounded-full bg-white shadow-[0_0_6px_2px_#7aaaff] motion-safe:animate-[stream_1.8s_linear_infinite] lg:block" style={{ animationDelay: `${-i * 0.37}s` }} />
                  <svg viewBox="-12 -12 24 24" className={`relative size-6 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-150 ${on ? "rotate-45 scale-150" : ""}`} aria-hidden="true">
                    <path d="M0 -11L1.6 -1.6L11 0L1.6 1.6L0 11L-1.6 1.6L-11 0L-1.6 -1.6Z" fill={on ? "var(--color-accent)" : "#eaf2ff"} />
                    <circle r="7" fill="#7aaaff" opacity="0.3" />
                    <circle r="3" fill="#fff" />
                  </svg>
                </span>
                <span className={`text-sm [text-shadow:0_0_6px_#000,0_0_12px_#000] lg:whitespace-nowrap lg:text-xs ${on ? "text-accent" : "text-ink"}`}>{s.name}</span>
              </motion.button>

              {on && (
                <motion.div
                  id="star-note"
                  role="tooltip"
                  initial={{ opacity: 0, y: above ? 6 : -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`pointer-events-none z-20 mb-2 ml-8 max-w-64 rounded-xl border border-accent bg-bg/95 p-3 text-left shadow-2xl lg:absolute lg:m-0 lg:w-56 ${above ? "lg:bottom-6" : "lg:top-9"} ${x(i) < 12 ? "lg:-left-6" : "lg:-left-28"}`}
                >
                  <p className="text-xs text-accent">{s.group}</p>
                  <p className="mt-1 text-sm text-ink">{s.note}</p>
                </motion.div>
              )}
            </li>
          );
        })}
      </ul>

      <p className="absolute bottom-6 left-16 right-4 text-xs text-muted lg:hidden">A black hole, 10 million suns, leaving 200,000 light-years of newborn stars. <Travelled /> <span className="motion-reduce:hidden">Hold to boost.</span></p>
    </div>
  );
}
