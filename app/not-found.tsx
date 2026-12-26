"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useMotionValueEvent, useTransform, useVelocity } from "motion/react";
import { Rocket, home } from "@/components/Flight";
import Starfield from "@/components/Starfield";

// Lost in space: fling the ship back to Earth, or take the button
export default function NotFound() {
  const router = useRouter();
  const space = useRef<HTMLElement>(null);
  const ship = useRef<HTMLDivElement>(null);
  const earth = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);
  const [flying, setFlying] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tilt = useTransform(useVelocity(x), [-1500, 1500], [-60, 60]); // leans into the turn

  // dragged or coasting, the ship docks once its middle is over the planet
  const check = () => {
    if (docked || !ship.current || !earth.current) return;
    const s = ship.current.getBoundingClientRect();
    const e = earth.current.getBoundingClientRect();
    if (Math.hypot(s.x + s.width / 2 - (e.x + e.width / 2), s.y + s.height / 2 - (e.y + e.height / 2)) > e.width / 2) return;
    setDocked(true);
    setTimeout(() => router.push("/"), 900);
  };
  useMotionValueEvent(x, "change", check);
  useMotionValueEvent(y, "change", check);

  return (
    <main ref={space} className="relative flex min-h-svh select-none flex-col items-center overflow-hidden px-6 py-16 text-center">
      <Starfield />
      <p className="text-sm text-accent">404. Signal lost</p>
      <h1 className="h2 mt-3">You drifted off the map.</h1>
      <p className="mt-3 text-muted" aria-live="polite">{docked ? "Docked. Taking you home." : "Fling the ship back to Earth."}</p>

      <div className="flex flex-1 items-center py-6">
        <motion.div
          ref={ship}
          drag={!docked}
          dragConstraints={space}
          dragElastic={0.4}
          onDragStart={() => setFlying(true)}
          onDragEnd={() => setFlying(false)}
          style={{ x, y, rotate: tilt }}
          animate={docked ? { scale: 0, opacity: 0 } : { scale: 1 }}
          transition={{ duration: 0.8 }}
          whileDrag={{ cursor: "grabbing" }}
          className="relative z-10 cursor-grab touch-none"
        >
          {/* idle drift, on its own element so it does not fight the drag */}
          <motion.div animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
            <Rocket burning={flying} />
          </motion.div>
        </motion.div>
      </div>

      <div ref={earth} aria-hidden="true" className="mb-8 size-32 shrink-0 rounded-full" style={home} />
      <Link href="/" className="btn border border-line hover:border-accent">Return home</Link>
    </main>
  );
}
