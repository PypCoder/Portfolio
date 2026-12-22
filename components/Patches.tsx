"use client";

import Reveal from "./Reveal";
import { certificates } from "@/lib/content";

// Certifications as mission patches: astronauts earn one for each mission flown
function Emblem({ kind }: { kind: number }) {
  if (kind === 0)
    return (
      <g>
        <circle cx="100" cy="100" r="22" fill="currentColor" />
        <ellipse cx="100" cy="100" rx="44" ry="12" fill="none" stroke="currentColor" strokeWidth="2" transform="rotate(-20 100 100)" />
      </g>
    );
  if (kind === 1)
    return (
      <g stroke="currentColor" strokeWidth="1.5" fill="currentColor">
        <path d="M66 116 L86 82 L108 104 L134 72" fill="none" />
        {[[66, 116], [86, 82], [108, 104], [134, 72]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" />)}
      </g>
    );
  if (kind === 2)
    return (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        {[14, 28, 42].map((r) => <circle key={r} cx="100" cy="100" r={r} strokeDasharray={`${r * 4} ${r * 2}`} />)}
        <circle cx="100" cy="100" r="5" fill="currentColor" />
      </g>
    );
  return (
    <g fill="currentColor">
      <path d="M100 58c14 12 18 34 10 58H90c-8-24-4-46 10-58z" />
      <path d="M90 100l-16 26 17-8zM110 100l16 26-17-8zM94 120h12l-6 22z" />
      <circle cx="100" cy="86" r="7" fill="var(--color-bg)" />
    </g>
  );
}

export default function Patches() {
  return (
    <div className="mt-28">
      <h3 className="font-display text-2xl">Mission patches</h3>
      <p className="mt-2 text-sm text-muted">Certifications earned along the way. Select one to verify it.</p>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
        {certificates.map((c, i) => (
          <li key={c.title}>
            <Reveal delay={i * 0.08}>
              <a href={c.href} target="_blank" rel="noreferrer" className="group block text-center">
                <svg viewBox="0 0 200 200" className="mx-auto w-full max-w-44 text-accent" aria-hidden="true">
                  <circle cx="100" cy="100" r="97" fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth="2" />
                  <circle cx="100" cy="100" r="62" fill="var(--color-bg)" />
                  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeDasharray="2 7" className="origin-center opacity-50 transition-transform duration-1000 group-hover:rotate-45 group-focus-visible:rotate-45" />
                  <Emblem kind={i % 4} />
                  <path id={`arc-${i}`} d="M22 100a78 78 0 0 1 156 0" fill="none" />
                  <text fontSize="13" letterSpacing="3" fill="var(--color-ink)">
                    <textPath href={`#arc-${i}`} startOffset="50%" textAnchor="middle">{c.patch}</textPath>
                  </text>
                  <text x="100" y="181" textAnchor="middle" fontSize="11" fill="var(--color-muted)">{c.date}</text>
                </svg>
                <span className="mt-4 block text-sm group-hover:text-accent">{c.title}</span>
                <span className="mt-1 block text-xs text-muted">{c.by}</span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
