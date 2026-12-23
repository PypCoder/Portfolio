"use client";

import { useEffect, useState } from "react";
import { motion, useScroll } from "motion/react";
import { nav, profile } from "@/lib/content";

export default function Nav() {
  const [active, setActive] = useState("home");
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    // A section is active once it crosses the middle of the screen
    const observer = new IntersectionObserver(
      // experience sits under Work, and the dock is the way to Play
      (entries) => entries.forEach((e) => e.isIntersecting && setActive({ experience: "work", dock: "playground" }[e.target.id] ?? e.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    [...nav, { id: "experience" }, { id: "dock" }].forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-bg/80 backdrop-blur-md">
      <nav className="shell flex h-16 items-center justify-between">
        <a href="#home" className="font-display text-sm font-medium" aria-label={profile.name}>
          Asad<span className="text-accent">.</span>
        </a>
        <ul className="flex gap-3 text-xs sm:gap-8 sm:text-sm">
          {nav.map(({ id, label }) => (
            <li key={id} className="relative">
              <a href={id === "playground" ? "/playground" : `#${id}`} className={`block py-2 transition-colors hover:text-ink ${active === id ? "text-ink" : "text-muted"}`}>
                {label}
              </a>
              {active === id && <motion.span layoutId="underline" className="absolute inset-x-0 bottom-0 h-px bg-accent" />}
            </li>
          ))}
        </ul>
      </nav>
      <motion.div style={{ scaleX: scrollYProgress }} className="h-px origin-left bg-accent/60" />
    </header>
  );
}
