"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Patches from "./Patches";
import Reveal from "./Reveal";
import { skills, timeline } from "@/lib/content";

export default function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.5"] });
  const top = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="experience" className="shell py-32">
      <h2 className="h2">Flight log</h2>
      <p className="mt-3 text-muted">Where I have worked and studied, newest first.</p>

      {/* a ship flies the trajectory as you scroll, past one planet per stop */}
      <ol ref={ref} className="relative mt-16 space-y-10">
        <li aria-hidden="true" className="absolute inset-y-0 left-5 border-l border-dashed border-line md:left-1/2" />
        <motion.li aria-hidden="true" style={{ top }} className="absolute left-5 z-10 -ml-3 -mt-3 text-accent md:left-1/2">
          <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
            <path d="M12 23c-4-4-6-9-5-15h10c1 6-1 11-5 15zM7 9L3 3l6 4zM17 9l4-6-6 4z" />
          </svg>
        </motion.li>
        {timeline.map((t, i) => (
          <li key={t.title} className={`relative pl-14 md:w-1/2 md:pl-0 ${i % 2 ? "md:ml-auto md:pl-14" : "md:pr-14 md:text-right"}`}>
            <span aria-hidden="true" className={`absolute top-6 size-4 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffd9ad,#a85a22_60%,#2b1608)] left-3 ${i % 2 ? "md:-left-2" : "md:left-auto md:-right-2"}`} />
            <Reveal className="rounded-2xl border border-line bg-surface p-6">
              <p className="text-xs text-accent">{t.when}</p>
              <h3 className="mt-2 font-display text-xl">{t.title}</h3>
              <p className="mt-1 text-sm text-muted">{t.where}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <h3 className="mt-28 font-display text-2xl">Onboard systems</h3>
      <p className="mt-2 text-sm text-muted">The tools I fly with.</p>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        {skills.map((s, i) => (
          <Reveal key={s.group} delay={i * 0.08} className="rounded-2xl border border-line bg-surface p-6">
            <dt className="flex items-center gap-3 font-display text-lg">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent shadow-[0_0_10px_2px_var(--color-accent)]" />
              {s.group}
            </dt>
            <dd className="mt-4 flex flex-wrap gap-2">
              {s.items.map((x) => <span key={x} className="rounded-full border border-line px-3 py-1 text-sm">{x}</span>)}
            </dd>
          </Reveal>
        ))}
      </dl>

      <Patches />
    </section>
  );
}
