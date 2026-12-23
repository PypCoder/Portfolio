"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { home, moon, Rocket } from "./Flight";
import Reveal from "./Reveal";

// The one thing not falling: a ship, still on its pad, with somewhere else to go
export default function Dock() {
  const [lit, setLit] = useState(false);

  return (
    <section id="dock" className="relative flex min-h-svh flex-col items-center overflow-hidden pt-28 text-center">
      <Reveal className="relative z-10 px-6">
        <p className="text-sm text-accent">Everything here is falling</p>
        <h2 className="h2 mt-3">Except one ship.</h2>
        <p className="mx-auto mt-4 max-w-md text-muted">There is still a way out. Fly to the playground, draw a digit for my network or race my agent.</p>
        {/* Flight.tsx turns this click into a launch */}
        <a
          href="/playground"
          className="btn mt-7 inline-block bg-accent text-bg hover:-translate-y-0.5"
          onPointerEnter={() => setLit(true)}
          onPointerLeave={() => setLit(false)}
          onFocus={() => setLit(true)}
          onBlur={() => setLit(false)}
        >
          Launch
        </a>
      </Reveal>

      {/* no box: the scene runs edge to edge and fades into the fall */}
      <div aria-hidden="true" className="relative mt-auto h-[26rem] w-full">
        {/* a soft light rising from the pad */}
        <div className={`absolute bottom-0 left-1/2 h-full w-72 -translate-x-1/2 bg-[radial-gradient(ellipse_at_bottom,#ffad5c,transparent_70%)] transition-opacity duration-700 ${lit ? "opacity-50" : "opacity-20"}`} />

        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
          <path d="M50 42C54 10 68 8 82 18" stroke="var(--color-accent)" strokeOpacity={lit ? 0.9 : 0.35} strokeDasharray="5 7" vectorEffect="non-scaling-stroke" className="transition-[stroke-opacity] duration-500" />
        </svg>
        <div className="absolute left-[82%] top-6 size-16 -translate-x-1/2 rounded-full sm:size-24" style={moon} />

        {/* the horizon of the home planet, dissolving at the sides and below */}
        <div className="absolute inset-x-0 bottom-0 h-44 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]">
          <div className="absolute left-1/2 top-16 h-[40rem] w-[170%] -translate-x-1/2 rounded-[50%]" style={home} />
        </div>

        <div className="absolute bottom-[6.75rem] left-1/2">
          <svg viewBox="0 0 60 180" className="absolute bottom-0 right-12 h-52 w-auto" fill="none" stroke="var(--color-muted)" strokeWidth="1.5">
            <path d="M14 180V12M34 180V12M14 12H34M14 40L34 68L14 96L34 124L14 152L34 180M34 52H56M34 110H52" />
            <circle cx="24" cy="6" r="3" stroke="none" fill="var(--color-accent)" className="motion-safe:animate-pulse" />
          </svg>
          <span className="absolute bottom-0 -left-16 h-1.5 w-32 rounded-full bg-muted" />
          <motion.div className="absolute -bottom-3.5 -left-10 motion-reduce:!transform-none" animate={{ y: lit ? -22 : 0 }} transition={{ type: "spring", stiffness: 120, damping: 12 }}>
            <Rocket burning={lit} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
