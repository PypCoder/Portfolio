"use client";

import { useEffect, useRef } from "react";
import { Renderer } from "ogl";
import type { MotionValue } from "motion/react";
import { createSky } from "@/lib/sky";

// tells the loading screen the sky has been drawn
function announce() {
  document.documentElement.dataset.sky = "ready";
  window.dispatchEvent(new Event("sky"));
}

type Props = { fall: MotionValue<number>; depth: MotionValue<number>; inside: boolean };

export default function BlackHole({ fall, depth, inside }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const insideRef = useRef(inside);

  useEffect(() => {
    insideRef.current = inside;
  }, [inside]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // phones get fewer pixels and coarser light rays. Sharpness drops by itself if frames come slowly.
    const phone = window.matchMedia("(pointer: coarse)").matches;
    let scale = Math.min(window.devicePixelRatio, 1.5) * (phone ? 0.5 : 0.75);
    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: scale, powerPreference: "high-performance" });
    } catch {
      announce(); // no WebGL: the plain page background shows
      return;
    }
    const gl = renderer.gl;
    const sky = createSky(renderer, phone);
    el.appendChild(gl.canvas);

    let width = 0;
    let height = 0;
    const resize = () => {
      // phone address bars resize the window while scrolling; do not rebuild the canvas for that
      if (renderer.dpr === scale && el.clientWidth === width && Math.abs(el.clientHeight - height) < 120) return;
      width = el.clientWidth;
      height = el.clientHeight;
      renderer.dpr = scale;
      renderer.setSize(el.clientWidth, el.clientHeight);
      gl.canvas.style.width = gl.canvas.style.height = "100%";
      sky.resize();
    };
    renderer.dpr = 0;
    resize();

    // drag to orbit; a resting mouse adds a little parallax
    const target = { yaw: 0, pitch: 0.14, px: 0, py: 0 };
    const look = { yaw: 0, pitch: 0.14 };
    let grab: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (!(e.target as Element).closest("a,button")) grab = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      target.px = e.clientX / window.innerWidth - 0.5;
      target.py = e.clientY / window.innerHeight - 0.5;
      if (!grab) return;
      target.yaw -= (e.clientX - grab.x) * 0.006;
      // on touch screens vertical swipes belong to scrolling
      if (e.pointerType === "mouse") target.pitch = Math.max(-0.7, Math.min(1.2, target.pitch + (e.clientY - grab.y) * 0.004));
      grab = { x: e.clientX, y: e.clientY };
    };
    const up = () => (grab = null);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let rush = 0;
    let slow = 0;
    let drawn = 0;
    // while the loading screen is up the camera waits far out, then closes in
    let zoom = !still && document.documentElement.dataset.loading ? 2.2 : 1;
    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      const dt = t - last;
      last = t;
      // one frame is enough while the loading screen covers it
      if (document.documentElement.dataset.loading === "1" && document.documentElement.dataset.sky) return;
      if (document.documentElement.dataset.loading !== "1") zoom += (1 - zoom) * (1 - Math.exp(-Math.min(dt, 50) / 700));
      // drop resolution if the device cannot keep up
      slow = dt > 30 && dt < 500 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 20 && scale > 0.4) {
        scale *= 0.75;
        slow = 0;
        resize();
      }
      // inside, the ride is only a backdrop: 30 frames a second is plenty and frees the device for scrolling
      if (insideRef.current && t - drawn < (document.documentElement.dataset.wake ? 80 : 30)) return;
      drawn = t;
      const speed = Math.min(1, Math.abs(window.scrollY - lastY) / 60);
      lastY = window.scrollY;
      rush += ((still ? 0 : speed) - rush) * 0.08;
      look.yaw += (target.yaw + target.px * 0.25 - look.yaw) * 0.07;
      look.pitch += (target.pitch + target.py * 0.12 - look.pitch) * 0.07;

      const u = sky.uniforms;
      u.uTime.value = still ? 0 : t / 1000;
      u.uFall.value = fall.get();
      u.uDepth.value = depth.get();
      u.uRush.value = rush;
      u.uZoom.value = zoom;
      u.uLook.value = [look.yaw, look.pitch];
      sky.render(insideRef.current);
      if (!document.documentElement.dataset.sky) announce();
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [fall, depth]);

  return <div ref={host} className="fixed inset-0 -z-10" aria-hidden="true" />;
}
