"use client";

import { useEffect, useRef, useState } from "react";
import { Geometry, Mesh, Program, Renderer } from "ogl";

let seen = false; // once per visit: not again when you come back from the playground

// Every particle is moved on the graphics chip: a star, then its collapse, the blast, and what is left behind
const vertex = `
precision highp float;
attribute vec4 seed;
uniform vec2 uFit;
uniform float uTime, uCharge, uCollapse, uBurst, uSize;
varying vec4 vColor;

vec3 onSphere(float a, float b) {
  float y = b * 2.0 - 1.0;
  float r = sqrt(1.0 - y * y);
  return vec3(cos(a * 6.2832) * r, y, sin(a * 6.2832) * r);
}
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

void main() {
  // 1. the star: a boiling surface, with loose gas spiralling in while the page loads
  vec3 dir = onSphere(seed.x, seed.y);
  float boil = sin(dir.x * 7.0 + uTime * 2.6) * sin(dir.y * 8.0 - uTime * 2.1) * sin(dir.z * 6.0 + uTime * 1.7);
  float R = mix(0.54, 0.44, uCharge);
  vec3 star = dir * R * (0.82 + 0.18 * pow(seed.z, 0.3) + 0.09 * boil);
  float loose = step(0.82, seed.w);
  float fall = fract(seed.z + uTime * 0.28);
  star = mix(star, dir * mix(1.9, R, fall * fall), loose);
  star.xz = turn(uTime * 0.35 + loose * fall * 2.5) * star.xz;
  vec3 color = mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.86, 0.62), smoothstep(-0.25, 0.55, boil));
  color = mix(color, vec3(0.55, 0.72, 1.0), loose);
  float alpha = mix(0.5, 0.7 * fall, loose);

  // 2. collapse: the core gives way, spinning faster as it shrinks
  float c = uCollapse * uCollapse * uCollapse;
  vec3 p = star * mix(1.0, 0.045, c);
  p.xz = turn(c * 7.0 * (1.4 - seed.z)) * p.xz;
  color = mix(color, vec3(0.85, 0.92, 1.0), c);

  // 3. the blast: everything left of the star is thrown clear
  if (uBurst > 0.0) {
    float b = 1.0 - pow(1.0 - uBurst, 3.0);
    p = dir * (0.05 + b * (0.6 + 2.2 * pow(seed.z, 2.0)));
    p.xz = turn(b * 0.6) * p.xz;
    color = mix(vec3(0.9, 0.95, 1.0), vec3(1.0, 0.45, 0.2), seed.z);
    alpha = (1.0 - uBurst) * 0.95;
  }

  float near = 1.0 + p.z * 0.22;
  gl_Position = vec4(p.xy * near * uFit, 0.0, 1.0);
  gl_PointSize = uSize * (0.55 + seed.y * 0.9) * near;
  vColor = vec4(color, alpha);
}
`;

const fragment = `
precision highp float;
varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(1.0, 0.0, d));
}
`;

const captions = ["A star is running out of fuel", "Core collapse", "Supernova", "Event horizon formed"];

export default function Loader() {
  const [open, setOpen] = useState(() => !seen);
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const skip = useRef(false);

  useEffect(() => {
    if (seen || !root.current || !host.current) return;
    const el = host.current;
    const html = document.documentElement;
    html.dataset.loading = "1"; // the black hole behind waits its turn
    const finish = () => {
      seen = true;
      delete html.dataset.loading;
      setOpen(false);
    };

    // what we are really waiting for: fonts, the page, and the black hole's first frame
    let done = 0;
    const load = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    const sky = new Promise<void>((r) => (html.dataset.sky ? r() : window.addEventListener("sky", () => r(), { once: true })));
    [document.fonts.ready, load, sky].forEach((p) => p.then(() => done++));

    let renderer: Renderer;
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) throw new Error("still");
      renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 1.5), alpha: true, premultipliedAlpha: true, depth: false });
    } catch {
      const t = setTimeout(finish, 600);
      return () => clearTimeout(t);
    }
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0); // see-through, so the real black hole can appear behind
    const count = window.matchMedia("(pointer: coarse)").matches ? 9000 : 22000;
    const seeds = Float32Array.from({ length: count * 4 }, () => Math.random());
    const program = new Program(gl, {
      vertex,
      fragment,
      transparent: true,
      depthTest: false,
      uniforms: {
        uFit: { value: [1, 1] }, uSize: { value: 2 }, uTime: { value: 0 }, uCharge: { value: 0 },
        uCollapse: { value: 0 }, uBurst: { value: 0 },
      },
    });
    program.setBlendFunc(gl.SRC_ALPHA, gl.ONE); // light adds up
    const mesh = new Mesh(gl, { mode: gl.POINTS, geometry: new Geometry(gl, { seed: { size: 4, data: seeds } }), program });
    el.appendChild(gl.canvas);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      const unit = Math.min(w, h) * (w < h ? 0.56 : 0.5);
      program.uniforms.uFit.value = [unit / (w / 2), unit / (h / 2)];
      program.uniforms.uSize.value = Math.max(2, unit / 130) * renderer.dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const u = program.uniforms;
    let frame = 0;
    let last = 0;
    let time = 0;
    let since = 0; // seconds since the collapse began
    let step = 0;
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const draw = (now: number) => {
      // a slow first frame must not make the story jump
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      time += dt;
      const tick = dt * 0.85; // the story runs a little slower than the clock
      u.uTime.value = time;
      u.uCharge.value += (done / 3 - u.uCharge.value) * 0.06;
      if (since > 0 || (done === 3 && time > 1) || time > 4) since += tick;
      u.uCollapse.value = clamp(since / 0.7);
      u.uBurst.value = clamp((since - 0.7) / 1.2);

      const next = since === 0 ? 0 : since < 0.7 ? 1 : since < 1.5 ? 2 : 3;
      if (next !== step && caption.current) caption.current.textContent = captions[(step = next)];
      if (flash.current) flash.current.style.opacity = String(since > 0.62 ? Math.max(0, 1 - Math.abs(since - 0.74) / (since < 0.74 ? 0.12 : 0.5)) : 0);
      if (skip.current) since = Math.max(since, 3.1);

      // the dark lifts on the black hole itself, then the page arrives around it
      if (since >= 3.1) delete html.dataset.loading;
      else if (since >= 0.75) html.dataset.loading = "reveal";
      if (backdrop.current) backdrop.current.style.opacity = String(1 - clamp((since - 0.75) / 0.8));
      if (root.current) root.current.style.opacity = String(1 - clamp((since - 3.1) / 0.4));
      renderer.render({ scene: mesh });
      if (since >= 3.5) return finish();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      delete html.dataset.loading;
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  if (!open) return null;
  return (
    <div ref={root} role="status" aria-label="Loading" onClick={() => (skip.current = true)} className="fixed inset-0 z-[60] cursor-pointer overflow-hidden">
      <div ref={backdrop} aria-hidden="true" className="absolute inset-0 bg-bg" />
      <div ref={host} aria-hidden="true" className="absolute inset-0" />
      <div ref={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#fff_0%,#ffd9a8_18%,transparent_60%)] opacity-0" />
      <div className="absolute inset-x-0 bottom-10 px-6 text-center [text-shadow:0_1px_8px_#000]">
        <p ref={caption} className="font-display text-sm text-ink">{captions[0]}</p>
        <p className="mt-2 text-xs text-muted">Tap to skip</p>
      </div>
    </div>
  );
}
