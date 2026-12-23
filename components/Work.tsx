"use client";

import { useRef, useState } from "react";
import CountUp from "./CountUp";
import Reveal from "./Reveal";
import { projects } from "@/lib/content";

// Each project is a golden record. Hover (or select) to see it running.
export default function Work() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<(typeof projects)[number]["shot"]>(
    projects[0].shot,
  );

  return (
    <section id="work" className="shell py-24">
      <Reveal>
        <h2 className="h2">Projects</h2>
        <p className="mt-3 max-w-2xl text-muted">
          A neural network written in NumPy, a protein model with a web app
          around it, and a team of research agents.
        </p>
      </Reveal>

      <div className="mt-16 space-y-24">
        {projects.map((p, i) => (
          <Reveal key={p.name}>
            <article className="grid items-center gap-10 md:grid-cols-2">
              <button
                type="button"
                aria-label={`Enlarge screenshot: ${p.shot.alt}`}
                onClick={() => {
                  setOpen(p.shot);
                  dialog.current?.showModal();
                }}
                className={`group relative mx-auto aspect-square w-full max-w-md ${i % 2 ? "md:order-2" : ""}`}
              >
                <Disc id={i} />
                {/* on touch screens there is no hover, so the screenshot is always shown */}
                <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-[#e7c15a] shadow-2xl transition duration-500 [@media(hover:hover)]:scale-50 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:scale-100 [@media(hover:hover)]:group-focus-visible:opacity-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.shot.src}
                    alt=""
                    loading="lazy"
                    className="w-full"
                  />
                </span>
              </button>

              <div>
                <p className="text-sm text-accent">{p.question}</p>
                <h3 className="mt-3 font-display text-3xl tracking-tight">
                  {p.name}
                </h3>
                <p className="mt-4 leading-relaxed text-muted">{p.text}</p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className="mt-8 font-display text-5xl font-medium tracking-tighter tabular-nums">
                  <CountUp
                    to={p.metric.value}
                    decimals={p.metric.value % 1 ? 2 : 0}
                    suffix={p.metric.suffix}
                  />
                </p>
                <p className="mt-1 text-sm text-muted">{p.metric.label}</p>
                <div className="mt-6 flex flex-wrap gap-6 text-sm">
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="border-b border-accent pb-1"
                  >
                    View the code
                  </a>
                  {"demo" in p && (
                    <a
                      href={p.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="border-b border-accent pb-1"
                    >
                      Live demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label={open.alt}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(94vw,62rem)] rounded-2xl border border-line bg-bg p-0 text-ink backdrop:bg-black/80"
      >
        <div className="p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={open.src}
            alt={open.alt}
            className="max-h-[70svh] w-full rounded-lg object-contain"
          />
          <form
            method="dialog"
            className="mt-4 flex items-center justify-between gap-4"
          >
            <p className="text-sm text-muted">{open.alt}</p>
            <button className="btn border border-line !px-4 !py-2 hover:border-accent">
              Close
            </button>
          </form>
        </div>
      </dialog>
    </section>
  );
}

// The record itself: grooves, the pulsar map etched on the real cover, and a centre label
function Disc({ id }: { id: number }) {
  const rays = [
    [-170, 92],
    [-132, 60],
    [-96, 78],
    [-52, 50],
    [-18, 118],
    [24, 66],
    [61, 84],
    [103, 56],
    [139, 72],
    [172, 48],
  ];
  return (
    <svg
      viewBox="-200 -200 400 400"
      className="size-full transition-transform duration-[2500ms] ease-out group-hover:rotate-90 motion-reduce:transform-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`gold${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.45" stopColor="#c99a35" />
          <stop offset="1" stopColor="#6d4c12" />
        </radialGradient>
      </defs>
      <circle r="196" fill={`url(#gold${id})`} />
      <g fill="none" stroke="#4a3208">
        {Array.from({ length: 30 }, (_, i) => (
          <circle
            key={i}
            r={78 + i * 4}
            strokeOpacity={i % 5 ? 0.22 : 0.5}
            strokeWidth="0.8"
          />
        ))}
        <circle r="70" strokeWidth="1.5" />
        {rays.map(([a, len]) => (
          <path
            key={a}
            d={`M0 0H${len}M${len * 0.45} -3v6M${len * 0.7} -3v6M${len - 3} -4v8`}
            transform={`rotate(${a})`}
            strokeWidth="1.2"
          />
        ))}
      </g>
      <circle r="6" fill="#4a3208" />
    </svg>
  );
}
