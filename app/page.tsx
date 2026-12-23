"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import "lenis/dist/lenis.css";
import Journey from "@/components/Journey";
import Loader from "@/components/Loader";
import Level from "@/components/Level";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Work from "@/components/Work";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Dock from "@/components/Dock";

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <Loader />
      <ReactLenis root options={{ lerp: 0.1 }}>
        <Journey>
          <Hero />
          <Level n={2} />
          <About />
          <Level n={3} />
          <Work />
          <Level n={4} />
          <Experience />
          <Skills />
          <Dock />
          <Level n={5} />
          <Contact />
        </Journey>
      </ReactLenis>
    </MotionConfig>
  );
}
