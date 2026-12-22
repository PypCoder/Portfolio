"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { levels } from "@/lib/content";

// The gate between levels: the title arrives stretched thin, snaps into shape, then is pulled apart again
export default function Level({ n }: { n: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scaleY = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [3.2, 1, 1, 3.2]);
  const scaleX = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.45, 1, 1, 0.45]);
  const opacity = useTransform(scrollYProgress, [0.05, 0.35, 0.65, 0.95], [0, 1, 1, 0]);
  const level = levels[n - 1];

  return (
    <div ref={ref} data-level={n} className="grid min-h-[75svh] place-items-center px-6 text-center">
      <motion.div style={{ scaleX, scaleY, opacity }} className="motion-reduce:!transform-none">
        <p className="text-sm text-accent">Level {n}</p>
        <p className="mt-3 font-display text-[clamp(2.25rem,8vw,5.5rem)] font-medium leading-none tracking-tight">{level.name}</p>
        <p className="mt-4 text-muted">{level.line}</p>
      </motion.div>
    </div>
  );
}
