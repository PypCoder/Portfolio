"use client";

import { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { profile, welcome } from "@/lib/content";

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.4, delay },
});

// The tall scroll track outside the horizon. The hole itself is drawn behind it.
// It tracks its own scroll, so the tracker only exists while this section does.
export default function Fall({ fall, onCross }: { fall: MotionValue<number>; onCross: () => void }) {
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress: progress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(progress, "change", (p) => {
    fall.set(p);
    if (p > 0.995) onCross();
  });

  const intro = useTransform(progress, [0, 0.1], [1, 0]);
  const warning = useTransform(progress, [0.55, 0.64, 0.84, 0.92], [0, 1, 1, 0]);
  const scale = useTransform(progress, [0.55, 0.92], [0.94, 1.12]);

  return (
    <section ref={track} className="relative h-[500svh] cursor-grab touch-pan-y select-none active:cursor-grabbing" aria-label="Falling into a black hole">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ opacity: intro }} className="absolute inset-0 flex flex-col justify-between px-6 py-16 text-center [text-shadow:0_0_24px_#000]">
          <motion.div {...enter(0.4)}>
            <p className="font-display text-[clamp(1.75rem,4.5vw,3rem)] font-medium tracking-tight">{welcome.title}</p>
            <p className="mt-2 text-muted">
              I am {profile.name}. {welcome.line}
            </p>
          </motion.div>
          <motion.p {...enter(1.6)} className="text-sm text-muted">
            {welcome.hint}
          </motion.p>
        </motion.div>
        <button onClick={onCross} className="absolute bottom-5 right-6 text-xs text-muted underline-offset-4 hover:text-accent hover:underline">
          Skip to portfolio
        </button>
        <motion.div style={{ opacity: warning, scale }} className="pointer-events-none absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.85),rgba(0,0,0,0.5)_35%,transparent_70%)] px-6 text-center">
          <div>
            <p className="text-sm text-accent">Warning: event horizon</p>
            <p className="mt-4 font-display text-[clamp(2rem,6vw,4.5rem)] font-medium leading-tight tracking-tight">
              There is no going back
              <br />
              from here.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
