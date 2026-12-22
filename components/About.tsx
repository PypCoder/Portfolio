"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Reveal from "./Reveal";
import { principles, statement } from "@/lib/content";

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = statement.split(" ");

  return (
    <section id="about" className="shell py-20">
      <p className="mb-8 text-sm text-accent">Launch</p>
      <p ref={ref} className="max-w-4xl font-display text-[clamp(1.6rem,3.8vw,2.75rem)] leading-[1.3] tracking-[-0.02em]">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
        ))}
      </p>
      <div className="mt-24 grid gap-10 sm:grid-cols-3">
        {principles.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.12} className="border-t border-line pt-6">
            <h3 className="font-display text-xl">{p.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
