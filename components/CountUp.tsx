"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";

// counts up once when it scrolls into view; writes straight to the DOM, so no re-renders
export default function CountUp({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });

  useEffect(() => {
    if (!seen) return;
    const controls = animate(0, to, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toFixed(decimals) + suffix;
      },
    });
    return () => controls.stop();
  }, [seen, to, decimals, suffix]);

  return <span ref={ref}>{to.toFixed(decimals) + suffix}</span>;
}
