"use client";

import { useEffect, useState } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import { levels } from "@/lib/content";

const ids = ["home", "about", "work", "experience", "skills", "dock", "contact"];

const levelOf = [1, 2, 3, 4, 4, 4, 5];

// Ride instrument: current level and distance left to the centre
export default function Hud({ depth }: { depth: MotionValue<number> }) {
  const [radius, setRadius] = useState("1.00");
  const [level, setLevel] = useState(0);

  useMotionValueEvent(depth, "change", (p) => setRadius(Math.max(0, 1 - p).toFixed(2)));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setLevel(Number((e.target as HTMLElement).dataset.level ?? levelOf[ids.indexOf(e.target.id)]) - 1)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll(`[data-level], ${ids.map((id) => `#${id}`).join(",")}`).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-40 rounded-full border border-line bg-bg/85 px-4 py-2 text-xs text-muted tabular-nums" aria-hidden="true">
      <span className="text-accent">Level {level + 1}</span> {levels[level]?.name}
      <span className="ml-3">r = {radius} rs</span>
    </div>
  );
}
