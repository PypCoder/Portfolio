"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";

const vertex = `attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

// Everything is measured from the black hole: "a" is the distance behind it, "c" the distance off its path (px)
const fragment = `
precision highp float;
uniform vec2 uRes, uHead;
uniform float uTime, uLen, uWide, uVertical, uSize, uLift, uTrail, uBoost;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }

void main() {
  vec2 d = gl_FragCoord.xy - uHead;
  float a = uVertical > 0.5 ? d.y : -d.x;
  float c = uVertical > 0.5 ? d.x : d.y;
  float t = clamp(a / uLen, 0.0, 1.0);
  float R = uSize;

  // the hole is steered; the wake follows late, and the far tail stays put
  float bend = mix(uLift, uTrail, smoothstep(0.0, 0.45, t)) * (1.0 - smoothstep(0.15, 0.85, t));
  c -= bend;
  d = uVertical > 0.5 ? vec2(c, d.y) : vec2(d.x, c);
  vec3 col = vec3(0.0);
  // the expensive gas and shock are only worked out where they can be seen
  if (abs(c) < max(uWide * 1.7, R * 5.0)) {

  // turbulent gas, left behind and drifting away from the hole
  float flow = a - uTime * 45.0;
  float warp = (fbm(vec2(flow * 0.012, c * 0.02)) - 0.5) * uWide * 1.1 * t;
  float half_ = mix(R * 0.6, uWide, pow(t, 0.7));
  float body = exp(-pow((c + warp) / half_, 2.0) * 2.0);
  float clumps = fbm(vec2(flow * 0.022, (c + warp) * 0.07));
  float threads = fbm(vec2(flow * 0.006, (c + warp) * 0.22));
  float fade = smoothstep(0.0, R, a) * smoothstep(1.0, 0.7, t);
  float gas = body * fade * (0.25 + 1.5 * clumps * clumps + 0.7 * pow(threads, 3.0));
  vec3 hot = mix(vec3(1.0, 0.62, 0.3), vec3(0.36, 0.6, 1.0), smoothstep(0.02, 0.3, t));
  col = hot * gas * mix(1.1, 0.55, t);

  // the bright spine, where the gas is densest
  col += vec3(0.85, 0.92, 1.0) * exp(-abs(c + warp * 0.35) / 2.5) * fade * (1.0 - t * 0.6) * (0.4 + clumps);

  // sparks: stars igniting inside the gas
  vec2 cell = vec2(flow, c) / 11.0;
  vec2 id = floor(cell);
  float spark = step(0.93, hash(id)) * smoothstep(0.3, 0.0, length(fract(cell) - 0.5));
  spark *= 0.5 + 0.5 * sin(uTime * 3.0 + hash(id + 7.0) * 6.28);
  col += vec3(0.8, 0.9, 1.0) * spark * body * fade * 1.6;

  }

  // distant stars rushing past, stretching into streaks on boost
  float along = uVertical > 0.5 ? gl_FragCoord.y : -gl_FragCoord.x;
  float across = uVertical > 0.5 ? gl_FragCoord.x : gl_FragCoord.y;
  for (float k = 1.0; k <= 2.0; k++) {
    float stretch = 1.0 + uBoost * 7.0;
    vec2 p = vec2((along - uTime * 90.0 * k) / (60.0 * stretch), across / (23.0 * k));
    vec2 cid = floor(p);
    // every star sits somewhere different in its cell, so no rows or grid show
    vec2 f = fract(p) - 0.5 - (vec2(hash(cid + 3.0), hash(cid + 11.0)) - 0.5) * vec2(0.6, 0.7);
    float star = step(0.95, hash(cid + k * 31.0)) * smoothstep(0.1, 0.0, abs(f.x)) * smoothstep(0.08, 0.0, abs(f.y));
    col += vec3(0.75, 0.82, 1.0) * star * (0.2 + 0.6 * hash(cid + 5.0));
  }

  // bow shock: gas piling up ahead of the hole
  float r = length(d);
  if (abs(a) < R * 6.0) {
  float ahead = -a;
  float shock = ahead - R * 2.3 + c * c / (R * 3.2);
  float arc = exp(-pow(shock / (R * 0.16), 2.0)) + 0.4 * exp(-pow(shock / (R * 0.6), 2.0));
  arc *= smoothstep(R * 4.5, R * 1.5, abs(c)) * (1.0 + 1.6 * uBoost);
  col += mix(vec3(0.4, 0.65, 1.0), vec3(1.0), 0.3) * arc * (0.75 + 0.5 * fbm(vec2(c * 0.05 - uTime, ahead * 0.05)));

  // the hole: hot gas spiralling in, a thin photon ring, and nothing at all
  float ang = atan(d.y, d.x);
  float swirl = fbm(vec2(ang * 3.0 + uTime * 2.2 + R / max(r, 1.0) * 5.0, r * 0.12));
  col += vec3(1.0, 0.6, 0.25) * exp(-pow((r - R * 1.35) / (R * 0.32), 2.0)) * (0.3 + 1.4 * swirl);
  col *= smoothstep(R * 0.92, R * 1.05, r);
  col += vec3(1.0, 0.9, 0.75) * exp(-pow((r - R * 1.05) / 1.6, 2.0));
  }

  col = 1.0 - exp(-col * 1.25);
  float alpha = max(max(col.r, col.g), col.b);
  alpha = max(alpha, 1.0 - smoothstep(R * 0.95, R * 1.05, r)); // the shadow hides what is behind it
  gl_FragColor = vec4(col, alpha);
}
`;

export default function WakeSky() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: Renderer;
    try {
      const dpr = window.matchMedia("(pointer: coarse)").matches ? 0.6 : 0.65; // soft gas needs few pixels
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr });
    } catch {
      return; // no WebGL: the stars still work without the gas
    }
    const gl = renderer.gl;
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: { uRes: { value: [1, 1] }, uHead: { value: [0, 0] }, uTime: { value: 0 }, uLen: { value: 1 }, uWide: { value: 1 }, uVertical: { value: 0 }, uSize: { value: 1 }, uLift: { value: 0 }, uTrail: { value: 0 }, uBoost: { value: 0 } },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    el.appendChild(gl.canvas);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      const k = renderer.dpr;
      const vertical = window.innerWidth < 1024;
      const u = program.uniforms;
      u.uRes.value = [w * k, h * k];
      u.uVertical.value = vertical ? 1 : 0;
      // phones: the hole sits at the bottom left and the wake climbs; desktops: it flies to the right
      u.uHead.value = vertical ? [28 * k, 96 * k] : [w * 0.86 * k, (h / 2) * k];
      u.uSize.value = (vertical ? 13 : 30) * k;
      u.uLen.value = (vertical ? h - 102 : w * 0.86) * k;
      u.uWide.value = (vertical ? 34 : 120) * k;
      renderer.render({ scene: mesh });
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    // move the mouse to steer, press and hold to boost; scrolling gives a push too
    const area = el.parentElement!;
    let aim = 0;
    let held = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.innerWidth < 1024) return;
      const r = el.getBoundingClientRect();
      aim = Math.max(-38, Math.min(38, (r.top + r.height / 2 - e.clientY) * 0.22));
    };
    const leave = () => (aim = 0);
    const press = (e: PointerEvent) => {
      if (!(e.target as Element).closest("button")) held = true;
    };
    const release = () => (held = false);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    let frame = 0;
    let last = 0;
    let lastY = window.scrollY;
    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      if (last && t - last < 30) return; // 30 frames a second
      const dt = last ? Math.min(t - last, 50) / 1000 : 0;
      last = t;
      const u = program.uniforms;
      const push = Math.max(held ? 1 : 0, Math.min(1, Math.abs(window.scrollY - lastY) / 80));
      lastY = window.scrollY;
      u.uBoost.value += (push - u.uBoost.value) * 0.14;
      u.uLift.value += (aim * renderer.dpr - u.uLift.value) * 0.16;
      u.uTrail.value += (u.uLift.value - u.uTrail.value) * 0.05;
      u.uTime.value += dt * (1 + 4 * u.uBoost.value);
      renderer.render({ scene: mesh });
    };
    // only animate while it is on screen
    const view = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      cancelAnimationFrame(frame);
      last = 0;
      // while the wake is on screen the background slows down, so both fit in the budget
      document.documentElement.dataset.wake = e.isIntersecting ? "on" : "";
      if (e.isIntersecting && !still) frame = requestAnimationFrame(draw);
    });
    view.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      view.disconnect();
      delete document.documentElement.dataset.wake;
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="absolute inset-0" />;
}
