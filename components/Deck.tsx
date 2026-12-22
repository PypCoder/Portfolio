"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import DigitPad from "./DigitPad";
import SnakeGame from "./SnakeGame";
import Starfield from "./Starfield";

const stations = [
  { id: "lab", name: "Neural lab", line: "Draw, and watch my network read it." },
  { id: "arena", name: "Snake arena", line: "Race an agent that taught itself." },
] as const;

export default function Deck() {
  const [station, setStation] = useState<"lab" | "arena">("lab");

  return (
    <MotionConfig reducedMotion="user">
      <Starfield />
      <header className="shell flex h-16 items-center justify-between text-sm">
        <Link href="/" onClick={() => sessionStorage.setItem("jump", "work")} className="text-muted hover:text-accent">
          Return to the mission
        </Link>
        <p className="text-muted">
          <span className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle" />
          Ship systems online
        </p>
      </header>

      <motion.main
        className="shell pb-24 pt-10"
        initial={{ opacity: 0, scale: 1.15, filter: "blur(10px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="h2">Welcome aboard, astronaut.</h1>
        <p className="mt-3 text-muted">Pick a station. Everything runs on your own device.</p>

        <div role="tablist" aria-label="Stations" className="mt-10 grid gap-3 sm:grid-cols-2">
          {stations.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={station === s.id}
              onClick={() => setStation(s.id)}
              className={`relative rounded-2xl border p-5 text-left transition-colors ${station === s.id ? "border-accent bg-surface" : "border-line hover:border-muted"}`}
            >
              <span className="text-xs text-accent">Station {i + 1}</span>
              <span className="mt-1 block font-display text-xl">{s.name}</span>
              <span className="mt-1 block text-sm text-muted">{s.line}</span>
              {station === s.id && <motion.span layoutId="dock" className="absolute inset-x-5 -bottom-px h-0.5 bg-accent" />}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={station}
            role="tabpanel"
            className="mt-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
          >
            {station === "lab" ? <DigitPad /> : <SnakeGame />}
          </motion.div>
        </AnimatePresence>
      </motion.main>
    </MotionConfig>
  );
}
