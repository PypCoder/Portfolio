"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useMotionValueEvent, useScroll } from "motion/react";
import BlackHole from "./BlackHole";
import Fall from "./Fall";
import Hud from "./Hud";
import Nav from "./Nav";

export default function Journey({ children }: { children: React.ReactNode }) {
  const [crossed, setCrossed] = useState(false);
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress: depth } = useScroll();
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  // Removing the outside world is what makes the horizon one-way
  const cross = useCallback(() => {
    setCrossed(true);
    requestAnimationFrame(() => {
      lenis?.resize();
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    });
  }, [lenis]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!crossed && p > 0.995) cross();
  });

  useEffect(() => {
    history.scrollRestoration = "manual";
    // arriving from the ship, or from an old /#section link, goes straight inside
    const t = setTimeout(() => {
      const id = sessionStorage.getItem("jump") ?? window.location.hash.slice(1);
      sessionStorage.removeItem("jump");
      if (!id) return;
      history.replaceState(history.state, "", window.location.pathname);
      setCrossed(true);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    });
    return () => clearTimeout(t);
  }, []);

  // in-page links scroll without writing #section into the address bar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#"]');
      const target = link && document.getElementById(link.getAttribute("href")!.slice(1));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target);
      else target.scrollIntoView({ behavior: "smooth" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return (
    <>
      <BlackHole fall={scrollYProgress} depth={depth} inside={crossed} />
      {crossed ? <Nav /> : <Fall ref={track} progress={scrollYProgress} onSkip={cross} />}
      <main>{children}</main>
      {crossed && <Hud depth={depth} />}
    </>
  );
}
