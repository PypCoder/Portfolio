"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";

// A deep space antenna. It idles with a faint signal, and fires when a message goes out.
export default function Dish({ sending, sent }: { sending: boolean; sent: boolean }) {
  const live = sending || sent;
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref); // the signal only animates while it is on screen
  return (
    <svg ref={ref} viewBox="0 0 320 200" className="mt-8 w-full max-w-sm" fill="none" aria-hidden="true">
      {/* signal rings leaving the feed, up and to the right */}
      {seen && [0, 1, 2, 3].map((i) => (
        <motion.path
          key={`${i}${live}`}
          d="M146 44A26 26 0 0 1 172 70"
          stroke="var(--color-accent)"
          strokeWidth="2"
          style={{ transformBox: "view-box", transformOrigin: "146px 70px" }}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 2.5], opacity: [live ? 1 : 0.45, 0] }}
          transition={{ duration: live ? 1.4 : 3.6, delay: i * (live ? 0.3 : 0.9), repeat: Infinity, ease: "easeOut" }}
        />
      ))}
      <g stroke="var(--color-ink)" strokeWidth="1.5">
        <path d="M70 60C62 118 112 160 172 142Z" fill="var(--color-surface)" />
        <path d="M121 101L146 70M70 60L146 70L172 142" strokeOpacity="0.6" />
        <path d="M118 137L100 184M118 137L150 184M82 184H170M108 163H134" />
      </g>
      <circle cx="146" cy="70" r="4" fill="var(--color-accent)" />
    </svg>
  );
}
