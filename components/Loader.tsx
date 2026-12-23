"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

let seen = false; // once per visit: not again when you come back from the playground

// A ring of light fills as the page really loads, then widens into the black hole behind it
export default function Loader() {
  const [open, setOpen] = useState(() => !seen);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (seen) return;
    const started = performance.now();
    const root = document.documentElement;
    const load = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    // BlackHole announces its first drawn frame
    const sky = new Promise<void>((r) => (root.dataset.sky ? r() : window.addEventListener("sky", () => r(), { once: true })));
    let timer: ReturnType<typeof setTimeout>;
    const finish = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        seen = true;
        setOpen(false);
      }, Math.max(350, 1100 - (performance.now() - started)));
    };
    const steps = [document.fonts.ready, load, sky].map((p) => p.then(() => setDone((n) => n + 1)));
    Promise.all(steps).then(finish);
    const giveUp = setTimeout(finish, 4000); // never hold anyone hostage
    return () => {
      clearTimeout(timer);
      clearTimeout(giveUp);
    };
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div role="status" aria-label="Loading" className="fixed inset-0 z-[60] grid place-items-center bg-bg" exit={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.15 }}>
          <motion.svg viewBox="0 0 100 100" className="size-44 motion-reduce:!transform-none" fill="none" aria-hidden="true" exit={{ scale: 7 }} transition={{ duration: 0.95, ease: [0.7, 0, 0.3, 1] }}>
            <circle cx="50" cy="50" r="40" stroke="var(--color-line)" strokeWidth="0.6" />
            {[{ w: 5, o: 0.18 }, { w: 1.2, o: 1 }].map(({ w, o }) => (
              <motion.circle
                key={w}
                cx="50"
                cy="50"
                r="40"
                stroke="var(--color-accent)"
                strokeWidth={w}
                strokeOpacity={o}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                initial={{ pathLength: 0.02 }}
                animate={{ pathLength: Math.max(0.08, done / 3) }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
            ))}
          </motion.svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
