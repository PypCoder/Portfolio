"use client";

import { motion } from "motion/react";
import CountUp from "./CountUp";
import Reveal from "./Reveal";
import SpotlightCard from "./SpotlightCard";
import { projects } from "@/lib/content";

const show = (i: number) => ({
  initial: { opacity: 0.15 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: { delay: 0.3 + i * 0.08, duration: 0.4 },
});

// Small illustrations of each system. They are diagrams, not real model output.
function Visual({ kind }: { kind: "layers" | "residues" | "agents" }) {
  if (kind === "layers")
    return (
      <div className="flex h-20 items-center gap-6" aria-hidden="true">
        {[5, 4, 4, 2].map((n, i) => (
          <motion.div key={i} {...show(i * 3)} className="flex flex-col gap-2">
            {Array.from({ length: n }, (_, j) => (
              <span key={j} className={`size-2 rounded-full ${i === 3 && j === 0 ? "bg-accent" : "bg-muted/50"}`} />
            ))}
          </motion.div>
        ))}
      </div>
    );
  if (kind === "residues")
    return (
      <div className="space-y-2" aria-hidden="true">
        {["HHHHHCCEEEECCHHHH", "HHHHHCCEECCCCHHHH"].map((row, r) => (
          <div key={r} className="flex gap-1 font-mono text-[10px]">
            {row.split("").map((c, i) => (
              <motion.span key={i} {...show(i)} className={`grid h-6 flex-1 place-items-center rounded-sm ${r === 1 && (i === 9 || i === 10) ? "bg-accent text-bg" : "bg-line/60 text-muted"}`}>
                {c}
              </motion.span>
            ))}
          </div>
        ))}
        <p className="text-xs text-muted">Illustration: original against mutated prediction</p>
      </div>
    );
  return (
    <ol className="flex flex-wrap items-center gap-2 text-xs text-muted">
      {["Planner", "Researcher", "Aggregator", "Reporter", "Summarizer"].map((a, i) => (
        <motion.li key={a} {...show(i * 4)} className="rounded-full border border-line px-3 py-1.5">{a}</motion.li>
      ))}
    </ol>
  );
}

export default function Work() {
  return (
    <section id="work" className="shell py-24">
      <Reveal>
        <h2 className="h2 max-w-2xl">Three questions that pulled me deeper.</h2>
      </Reveal>

      {/* Cards stick and stack, so each chapter covers the last */}
      <div className="mt-16 space-y-10">
        {projects.map((p, i) => (
          <div key={p.name} className="md:sticky" style={{ top: `${6 + i * 1.25}rem` }}>
            <SpotlightCard className="!bg-surface !p-7 sm:!p-12" spotlightColor="#ffad5c" intensity={0.1}>
              <div className="grid gap-10 md:min-h-[22rem] md:grid-cols-[1.4fr_1fr]">
                <div className="flex flex-col">
                  <p className="text-sm text-muted">Discovery 0{i + 1}</p>
                  <p className="mt-2 text-sm text-accent">{p.question}</p>
                  <h3 className="mt-4 font-display text-3xl tracking-tight">{p.name}</h3>
                  <p className="mt-4 leading-relaxed text-muted">{p.text}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    {p.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  <div className="mt-auto flex gap-6 pt-8 text-sm">
                    <a href={p.href} target="_blank" rel="noreferrer" className="border-b border-accent pb-1">
                      View the code
                    </a>
                    {"demo" in p && (
                      <a href={p.demo} target="_blank" rel="noreferrer" className="border-b border-accent pb-1">
                        Live demo
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-10">
                  <div>
                    <p className="font-display text-6xl font-medium tracking-tighter tabular-nums">
                      <CountUp to={p.metric.value} decimals={p.metric.value % 1 ? 2 : 0} suffix={p.metric.suffix} />
                    </p>
                    <p className="mt-1 text-sm text-muted">{p.metric.label}</p>
                  </div>
                  <Visual kind={p.visual} />
                </div>
              </div>
            </SpotlightCard>
          </div>
        ))}
      </div>


      <Reveal className="mt-16">
        <a href="/playground" className="group flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line bg-surface p-7 transition-colors hover:border-accent sm:p-10">
          <span>
            <span className="text-sm text-accent">A ship is docked here</span>
            <span className="mt-2 block font-display text-2xl">Board the playground</span>
            <span className="mt-2 block text-muted">Draw for my network, or race my agent.</span>
          </span>
          <span className="btn bg-accent text-bg transition-transform group-hover:translate-x-1">Board ship</span>
        </a>
      </Reveal>
    </section>
  );
}
