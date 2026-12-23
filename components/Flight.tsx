"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

const stars =
  "bg-[radial-gradient(1px_1px_at_12%_22%,#fff,transparent),radial-gradient(1px_1px_at_78%_14%,#fff,transparent),radial-gradient(1.5px_1.5px_at_64%_46%,#fff,transparent),radial-gradient(1px_1px_at_28%_61%,#fff,transparent),radial-gradient(1px_1px_at_88%_70%,#fff,transparent),radial-gradient(1px_1px_at_41%_9%,#fff,transparent)]";

// two different worlds, so it is clear the ship went somewhere
export const home = { background: "radial-gradient(circle at 50% 0%, #2f6fa8, #123252 40%, #081523)", boxShadow: "0 -8px 40px #4da3ff66" };
export const moon = {
  background:
    "radial-gradient(ellipse 4% 3% at 36% 8%, #55545c 90%, transparent), radial-gradient(ellipse 6% 4% at 62% 13%, #55545c 90%, transparent), radial-gradient(ellipse 2% 1.5% at 55% 4%, #55545c 90%, transparent), radial-gradient(circle at 50% 0%, #9b99a3, #6b6a73 45%, #3a3942)",
};

// Out to the playground on the moon, and back home again
export default function Flight() {
  const router = useRouter();
  const path = usePathname();
  const [phase, setPhase] = useState<"idle" | "launch" | "cruise" | "land">(path === "/playground" ? "land" : "idle");
  const [down, setDown] = useState(false);
  const [back, setBack] = useState(false);
  const from = back ? moon : home;
  const to = back ? home : moon;
  const d = back ? -1 : 1; // the return trip is flown right to left

  // take over every link to the playground, and the link back from it
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const returning = window.location.pathname === "/playground";
      const link = (e.target as Element).closest?.(returning ? 'a[href="/"]' : 'a[href="/playground"]');
      if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      // the link's own handler no longer runs, so remember where to land
      if (returning) sessionStorage.setItem("jump", "dock");
      router.prefetch(returning ? "/" : "/playground");
      setBack(returning);
      setDown(false);
      setPhase("launch");
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          aria-hidden="true"
          data-flight={phase}
          className={`fixed inset-0 z-[60] overflow-hidden bg-bg motion-reduce:hidden ${stars}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* lift-off: the ground falls away and the ship tips over towards space */}
          {phase === "launch" && (
            <>
              <motion.div className="absolute left-1/2 top-[78%] h-[60vw] w-[180vw] rounded-[50%]" style={{ ...from, x: "-50%" }} animate={{ y: [0, 0, "40vh"] }} transition={{ duration: 1.3, delay: 0.3, times: [0, 0.35, 1], ease: "easeIn" }} />
              <motion.div
                className="absolute left-[calc(50%-2.5rem)] top-[calc(78%-10rem)]"
                animate={{ x: [0, 0, `${65 * d}vw`], y: [0, "-28vh", "-95vh"], rotate: [0, 4 * d, 48 * d] }}
                transition={{ duration: 1.3, delay: 0.4, times: [0, 0.5, 1], ease: "easeIn" }}
                onAnimationComplete={() => {
                  setPhase("cruise");
                  router.push(back ? "/" : "/playground");
                }}
              >
                <Rocket burning />
              </motion.div>
              <Dust delay={0.35} />
            </>
          )}

          {/* crossing: home shrinks behind, the moon grows ahead */}
          {phase === "cruise" && (
            <>
              {[18, 31, 67, 82].map((top, i) => (
                <motion.span key={top} className={`absolute left-0 h-px w-28 from-transparent to-ink/70 ${back ? "bg-gradient-to-l" : "bg-gradient-to-r"}`} style={{ top: `${top}%` }} initial={{ x: back ? "-20vw" : "110vw" }} animate={{ x: back ? "110vw" : "-20vw" }} transition={{ duration: 0.55, delay: i * 0.14, repeat: Infinity, ease: "linear" }} />
              ))}
              <motion.div className={`absolute top-[58%] size-28 rounded-full ${back ? "right-[4%]" : "left-[4%]"}`} style={from} initial={{ scale: 1.6 }} animate={{ scale: 0.45 }} transition={{ duration: 1.5, ease: "easeOut" }} />
              <motion.div className={`absolute top-[26%] size-28 rounded-full ${back ? "left-[4%]" : "right-[4%]"}`} style={to} initial={{ scale: 0.35 }} animate={{ scale: 1.5 }} transition={{ duration: 1.5, ease: "easeIn" }} />
              <motion.div
                className="absolute left-[calc(50%-2.5rem)] top-[calc(50%-5rem)]"
                initial={{ x: `${-34 * d}vw`, y: "12vh", rotate: 55 * d }}
                animate={{ x: `${30 * d}vw`, y: ["12vh", "-10vh", "-14vh"], rotate: 100 * d }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                onAnimationComplete={() => setPhase("land")}
              >
                <div className="scale-50"><Rocket burning /></div>
              </motion.div>
            </>
          )}

          {/* arrival: the moon comes up to meet the ship as it swings upright */}
          {phase === "land" && (
            <>
              <motion.div className="absolute left-1/2 top-[78%] h-[60vw] w-[180vw] rounded-[50%]" style={{ ...to, x: "-50%" }} initial={{ y: "35vh" }} animate={{ y: 0 }} transition={{ duration: 1.3, ease: "easeOut" }} />
              <motion.div
                className="absolute left-[calc(50%-2.5rem)] top-[calc(78%-10rem)]"
                initial={{ x: `${-55 * d}vw`, y: "-75vh", rotate: 50 * d }}
                animate={{ x: 0, y: 0, rotate: 0 }}
                transition={{ duration: 1.7, ease: [0.25, 0.6, 0.3, 1] }}
                onAnimationComplete={() => {
                  setDown(true);
                  setTimeout(() => setPhase("idle"), 600);
                }}
              >
                <Rocket burning={!down} />
              </motion.div>
              {down && <Dust />}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// kicked up at lift-off and touchdown
function Dust({ delay = 0 }: { delay?: number }) {
  return [-1, 1].map((side) => (
    <motion.span
      key={side}
      className="absolute left-1/2 top-[78%] h-6 w-16 rounded-full bg-muted/50 blur-md"
      initial={{ x: "-50%", y: "-60%", opacity: 0 }}
      animate={{ x: `${-50 + side * 160}%`, opacity: [0.8, 0], scale: 2 }}
      transition={{ duration: 0.9, delay }}
    />
  ));
}

export function Rocket({ burning }: { burning: boolean }) {
  return (
    <svg viewBox="0 0 80 160" className="h-40 w-20 overflow-visible">
      {burning && (
        <motion.g style={{ transformBox: "fill-box", transformOrigin: "top" }} animate={{ scaleY: [1, 1.35, 0.9, 1.2, 1] }} transition={{ duration: 0.25, repeat: Infinity }}>
          <path d="M30 128Q40 190 50 128Z" fill="var(--color-accent)" />
          <path d="M35 128Q40 162 45 128Z" fill="#fff3dd" />
        </motion.g>
      )}
      <path d="M24 92L8 128V140L28 122M56 92L72 128V140L52 122" fill="var(--color-accent)" />
      <path d="M40 4C58 24 62 62 54 122H26C18 62 22 24 40 4Z" fill="var(--color-ink)" />
      <path d="M40 4C49 14 54 26 56 38H24C26 26 31 14 40 4Z" fill="var(--color-accent)" />
      <circle cx="40" cy="62" r="11" fill="var(--color-bg)" stroke="#8b8994" strokeWidth="4" />
      <path d="M30 122H50L52 130H28Z" fill="#8b8994" />
    </svg>
  );
}
