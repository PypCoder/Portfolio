"use client";

import { useEffect, useRef } from "react";

// The view out of the ship: stars drifting past, cheap enough to run behind the games
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const stars = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8 }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = () => {
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        if (!still) s.x = (s.x + 0.00025 * s.z) % 1;
        ctx.fillStyle = `rgba(243,239,232,${s.z * 0.6})`;
        ctx.fillRect(s.x * canvas.width, s.y * canvas.height, s.z * 1.8, s.z * 1.8);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} className="fixed inset-0 -z-10" aria-hidden="true" />;
}
