"use client";

import BlurText from "./BlurText";
import Reveal from "./Reveal";
import { profile } from "@/lib/content";

export default function Hero() {
  return (
    <section id="home" className="relative flex min-h-svh items-center">
      <div className="shell relative pb-32 pt-24">
        <Reveal>
          <p className="mb-6 text-sm text-muted">
            Level 1. You made it through. I am {profile.name}, {profile.role} from {profile.location}.
          </p>
        </Reveal>
        <div role="heading" aria-level={1} className="max-w-4xl font-display text-[clamp(2.75rem,8vw,6rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          <BlurText text="I build the model, then everything around it." delay={90} />
        </div>
        <Reveal delay={0.5}>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
            Nothing you pass from here is filler: backpropagation written by hand, my own networks, and the products built on them. Keep falling.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#work" className="btn bg-accent text-bg hover:-translate-y-0.5">Explore the work</a>
            <a href={profile.resume} target="_blank" rel="noreferrer" className="btn border border-line hover:border-accent">Resume</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
