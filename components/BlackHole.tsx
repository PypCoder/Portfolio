"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import type { MotionValue } from "motion/react";

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// Non-rotating (Schwarzschild) black hole. Unit of length: the horizon radius rs = 1.
const fragment = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uTime, uFall, uInside, uDepth, uRush;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

// approximate colour of a glowing body at temperature k (kelvin)
vec3 blackbody(float k) {
  float t = clamp(k, 1200.0, 20000.0) / 100.0;
  float r = t <= 66.0 ? 1.0 : 1.292936 * pow(t - 60.0, -0.1332047);
  float g = t <= 66.0 ? 0.3900816 * log(t) - 0.6318414 : 1.1298909 * pow(t - 60.0, -0.0755148);
  float b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : 0.5432068 * log(t - 10.0) - 1.1962541);
  return pow(clamp(vec3(r, g, b), 0.0, 1.0), vec3(1.6));
}

vec3 sky(vec3 d) {
  vec3 col = vec3(0.0);
  vec2 s = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));
  for (float k = 0.0; k < 2.0; k++) {
    vec2 p = s * (45.0 + 50.0 * k);
    vec2 c = floor(p);
    vec2 off = vec2(hash(c + 1.3), hash(c + 8.1)) - 0.5;
    float on = step(0.94, hash(c + k * 17.0));
    col += on * smoothstep(0.16, 0.0, length(fract(p) - 0.5 - off * 0.6)) * blackbody(3000.0 + 9000.0 * hash(c + 3.0)) * (0.3 + hash(c + 5.0));
  }
  // faint galactic band
  float band = exp(-pow(dot(d, normalize(vec3(0.3, 1.0, 0.2))) * 3.5, 2.0));
  float n = noise(d.xz * 5.0 + d.y * 3.0) * noise(d.xy * 11.0);
  col += band * n * vec3(0.10, 0.08, 0.14);
  return col;
}

// thin disk from the innermost stable orbit (3 rs) outwards
vec4 disk(vec3 p, vec3 ray) {
  float r = length(p.xz);
  if (r < 3.0 || r > 12.0) return vec4(0.0);
  float a = atan(p.z, p.x) + uTime * 4.0 / pow(r, 1.5);
  vec2 q = vec2(cos(a), sin(a));
  float n = noise(q * 2.0 + r * 2.2) * 0.55 + noise(q * 5.0 + r * 5.5) * 0.3 + noise(q * 9.0 + r * 13.0) * 0.15;

  // orbital speed, gravitational redshift and Doppler shift
  float v = sqrt(0.5 / (r - 1.0));
  vec3 vel = normalize(vec3(-p.z, 0.0, p.x)) * v;
  float g = sqrt(1.0 - 1.0 / r) * sqrt(1.0 - v * v) / (1.0 + dot(vel, normalize(ray)));

  float heat = pow(3.0 / r, 0.75);
  float edge = smoothstep(3.0, 3.35, r) * smoothstep(12.0, 6.0, r);
  vec3 col = blackbody(5200.0 * heat * g) * pow(g, 3.0) * heat * heat * edge * (0.2 + 2.4 * n * n) * 2.2;
  return vec4(col, clamp(edge * (0.35 + n), 0.0, 0.92));
}

vec3 outside(vec2 uv) {
  float dist = mix(19.0, 1.15, pow(uFall, 0.85));
  float yaw = uLook.x;
  float tilt = mix(uLook.y, 0.04, smoothstep(0.4, 0.9, uFall));
  vec3 pos = vec3(sin(yaw) * cos(tilt), sin(tilt), cos(yaw) * cos(tilt)) * dist;
  vec3 fwd = normalize(-pos);
  vec3 right = normalize(cross(fwd, vec3(0, 1, 0)));
  vec3 up = cross(right, fwd);
  vec3 dir = normalize(fwd * 1.3 + uv.x * right + uv.y * up);

  float h2 = dot(cross(pos, dir), cross(pos, dir));
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  bool captured = false;

  for (int i = 0; i < STEPS; i++) {
    float r = length(pos);
    if (r < 1.0) { captured = true; break; }
    if (r > 32.0 && dot(pos, dir) > 0.0) break;
    float dt = clamp(STEP * r, 0.025, 1.4);
    dir += -1.5 * h2 * pos / pow(r, 5.0) * dt;
    vec3 nextPos = pos + dir * dt;
    if (pos.y * nextPos.y < 0.0) {
      vec4 d = disk(mix(pos, nextPos, pos.y / (pos.y - nextPos.y)), dir);
      col += d.rgb * (1.0 - alpha);
      alpha += d.a * (1.0 - alpha);
    }
    pos = nextPos;
  }
  if (!captured) col += sky(normalize(dir)) * (1.0 - alpha);
  col = 1.0 - exp(-col * 1.15);
  return col * (1.0 - smoothstep(0.9, 0.995, uFall));
}

// The ride: the further in, the longer everything is stretched towards the centre
vec3 inside(vec2 uv) {
  float r = length(uv) + 0.001;
  float a = atan(uv.y, uv.x) / 6.28318 + 0.5;
  float stretch = 1.0 + 7.0 * uDepth * uDepth + 5.0 * uRush;
  vec3 col = vec3(0.0);
  for (float k = 1.0; k <= 3.0; k++) {
    float lanes = 80.0 * k;
    vec2 p = vec2(a * lanes, (1.1 / sqrt(r) * 3.0) / stretch + uTime * (0.3 + 0.12 * k) + uDepth * 30.0 / stretch);
    vec2 c = floor(p);
    c.x = mod(c.x, lanes);
    vec2 f = fract(p) - 0.5;
    float s = step(0.93, hash(c + k * 9.0)) * smoothstep(0.4, 0.0, abs(f.x)) * smoothstep(0.5, 0.0, abs(f.y));
    vec3 tint = blackbody(mix(2200.0 + 9000.0 * hash(c), 2000.0 + 2500.0 * hash(c), uDepth));
    col += s * tint * smoothstep(0.05, 0.7, r) * 0.5;
  }
  // looking back: the outside universe shrinks to a bright window
  float win = mix(0.34, 0.015, sqrt(uDepth));
  vec2 w = uv / win;
  col += sky(normalize(vec3(w * 0.7, 1.0))) * smoothstep(1.0, 0.7, length(w)) * 0.55;
  col += blackbody(3800.0) * exp(-pow((r - win) / (0.012 + win * 0.05), 2.0)) * 0.3;
  return col + vec3(0.018, 0.020, 0.032);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float fit = min(1.0, uRes.x / uRes.y * 0.95);
  vec3 col = uInside > 0.5 ? inside(uv) : outside(uv / mix(fit, 1.0, uFall));
  gl_FragColor = vec4(col, 1.0);
}
`;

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
    // phones get fewer pixels and coarser light rays: the glow is soft, so it hardly shows
    const phone = window.matchMedia("(pointer: coarse)").matches;
    let scale = Math.min(window.devicePixelRatio, 1.5) * (phone ? 0.45 : 0.6);
    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: scale, powerPreference: "high-performance" });
    } catch {
      announce(); // no WebGL: the plain page background shows
      return;
    }
    const gl = renderer.gl;
    const program = new Program(gl, {
      vertex,
      fragment: (phone ? "#define STEPS 130\n#define STEP 0.09\n" : "#define STEPS 220\n#define STEP 0.06\n") + fragment,
      uniforms: {
        uRes: { value: [1, 1] }, uLook: { value: [0, 0.14] }, uTime: { value: 0 },
        uFall: { value: 0 }, uInside: { value: 0 }, uDepth: { value: 0 }, uRush: { value: 0 },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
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
      program.uniforms.uRes.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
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
    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      const dt = t - last;
      last = t;
      // drop resolution if the device cannot keep up
      slow = dt > 30 && dt < 500 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && scale > 0.4) {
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

      const u = program.uniforms;
      u.uTime.value = still ? 0 : t / 1000;
      u.uFall.value = fall.get();
      u.uDepth.value = depth.get();
      u.uRush.value = rush;
      u.uLook.value = [look.yaw, look.pitch];
      u.uInside.value = insideRef.current ? 1 : 0;
      renderer.render({ scene: mesh });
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
