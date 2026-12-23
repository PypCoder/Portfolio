"use client";

import { useState } from "react";
import { skills } from "@/lib/content";

const all = skills.flatMap((g) => g.items.map((s) => ({ ...s, group: g.group })));
type Skill = (typeof all)[number];

// vertical offsets in rem, cycled so neighbouring labels never collide
const lanes = [-2.6, 2.6, -5, 5];
const at = (i: number) => 4 + (i / (all.length - 1)) * 84;

// RBH-1: a black hole with a long thin wake. The skills are the bright knots along it.
export default function Wake() {
  const [picked, setPicked] = useState<Skill | null>(null);

  return (
    <div>
      <div className="relative mt-10 px-6 md:h-80 md:px-0">
        {/* the streak and the bow shock at its tip; vertical on phones */}
        <div aria-hidden="true" className="absolute bottom-0 left-7 top-0 w-px bg-gradient-to-t from-transparent via-[#7aaaff] to-white md:bottom-auto md:left-0 md:right-[8%] md:top-1/2 md:h-px md:w-auto md:bg-gradient-to-r" />
        <div aria-hidden="true" className="absolute left-0 right-[8%] top-1/2 hidden h-6 -translate-y-1/2 bg-gradient-to-r from-transparent to-[#7aaaff]/40 blur-md md:block" />
        <svg viewBox="0 0 80 160" className="absolute right-[2%] top-1/2 hidden h-40 -translate-y-1/2 md:block" fill="none" aria-hidden="true">
          <path d="M8 8C92 40 92 120 8 152" stroke="#7aaaff" strokeWidth="10" strokeOpacity="0.2" />
          <path d="M14 26C82 50 82 110 14 134" stroke="#eaf2ff" strokeWidth="1.5" />
          <circle cx="44" cy="80" r="11" fill="#000" stroke="#ffad5c" strokeWidth="2" />
        </svg>

        <ul>
          {all.map((s, i) => (
            <li key={s.name} className="relative md:absolute md:left-[var(--x)] md:top-1/2 md:w-0" style={{ ["--x" as string]: `${at(i)}%` }}>
              <button
                type="button"
                onMouseEnter={() => setPicked(s)}
                onFocus={() => setPicked(s)}
                onClick={() => setPicked(s)}
                aria-pressed={picked?.name === s.name}
                className="group flex items-center gap-3 py-2 md:block md:py-0"
              >
                <span aria-hidden="true" className={`block size-2 shrink-0 rounded-full bg-white shadow-[0_0_10px_3px_#7aaaff] transition-transform group-hover:scale-[2] md:absolute md:-left-1 md:-top-1 ${picked?.name === s.name ? "scale-[2]" : ""}`} />
                {/* thin tether from the knot to its label */}
                <span aria-hidden="true" className="absolute left-0 hidden w-px bg-line md:block" style={{ top: `${Math.min(lanes[i % 4], 0)}rem`, height: `${Math.abs(lanes[i % 4])}rem` }} />
                <span
                  className={`text-sm transition-colors md:absolute md:-translate-x-1/2 md:-translate-y-1/2 md:whitespace-nowrap md:rounded-full md:bg-bg md:px-2.5 md:py-1 md:text-xs group-focus-visible:ring-1 group-focus-visible:ring-accent ${picked?.name === s.name ? "text-accent" : "text-muted group-hover:text-ink"}`}
                  style={{ top: `${lanes[i % 4]}rem` }}
                >
                  {s.name}
                </span>
              </button>
              {/* phones: the note opens under the skill that was tapped */}
              {picked?.name === s.name && <p className="ml-5 pb-2 text-xs text-muted md:hidden">{s.note}</p>}
            </li>
          ))}
        </ul>
      </div>

      <div role="status" className="shell mt-4 hidden min-h-20 text-center md:block">
        <p className="font-display text-lg text-accent">{picked ? picked.name : "Select a star"}</p>
        <p className="mt-1 text-sm text-muted">{picked ? `${picked.note} (${picked.group})` : "Hover or tap to see where I have used it."}</p>
      </div>
    </div>
  );
}
