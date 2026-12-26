import { Mesh, Program, RenderTarget, Renderer, Triangle } from "ogl";

// filmic curve: bright gas rolls off to white instead of clipping
const develop = `
vec3 develop(vec3 c) {
  c *= 0.85;
  return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
}
`;

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// Non-rotating (Schwarzschild) black hole. Unit of length: the horizon radius rs = 1.
const fragment = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uTime, uFall, uInside, uDepth, uRush, uZoom, uRaw;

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

// noise in three dimensions, so the gas has no seam where the angle wraps round
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 q = i.xy + i.z * vec2(37.0, 17.0);
  float a = mix(mix(hash(q), hash(q + vec2(1, 0)), f.x), mix(hash(q + vec2(0, 1)), hash(q + 1.0), f.x), f.y);
  q += vec2(37.0, 17.0);
  float b = mix(mix(hash(q), hash(q + vec2(1, 0)), f.x), mix(hash(q + vec2(0, 1)), hash(q + 1.0), f.x), f.y);
  return mix(a, b, f.z);
}

// clumps and filaments, drawn out along the orbit
float gas(float r, float a) {
  vec3 p = vec3(cos(a) * 1.7, sin(a) * 1.7, r * 1.7);
  p.xy += 0.35 * vec2(noise3(p * 1.7), noise3(p * 1.7 + 7.0));
  float sum = 0.0, amp = 0.55;
  for (int i = 0; i < OCTAVES; i++) {
    sum += amp * noise3(p);
    p = p * vec3(2.1, 2.1, 1.9) + 3.1;
    amp *= 0.5;
  }
  return sum;
}

// thin disk from just inside the innermost stable orbit outwards
vec4 disk(vec3 p, vec3 ray) {
  float r = length(p.xz);
  if (r < 2.6 || r > 14.0) return vec4(0.0);
  float a = atan(p.z, p.x);
  float spin = 5.0 / pow(r, 1.5);
  // Inner gas orbits faster and would wind the pattern into hairlines.
  // So two copies take turns, each replaced before it winds too far.
  float t = uTime / 9.0;
  float one = fract(t), two = fract(t + 0.5);
  float n = mix(gas(r, a + spin * one * 9.0), gas(r + 11.0, a + spin * two * 9.0), abs(one * 2.0 - 1.0));

  // orbital speed, gravitational redshift and Doppler shift
  float v = sqrt(0.5 / (r - 1.0));
  vec3 vel = normalize(vec3(-p.z, 0.0, p.x)) * v;
  float g = sqrt(1.0 - 1.0 / r) * sqrt(1.0 - v * v) / (1.0 + dot(vel, normalize(ray)));

  float heat = pow(3.0 / r, 0.75);
  float edge = smoothstep(2.6, 3.4, r) * smoothstep(14.0, 6.5, r);
  float dense = smoothstep(0.3, 0.74, n);
  vec3 tint = blackbody(4700.0 * heat * mix(1.0, g, 0.8) * (0.85 + 0.35 * dense));
  vec3 col = tint * pow(g, 2.6) * pow(heat, 2.6) * edge * (0.12 + 3.4 * dense * dense);
  return vec4(col, clamp(edge * (0.2 + 0.95 * dense), 0.0, 0.96));
}

vec3 outside(vec2 uv) {
  float dist = mix(19.0, 1.15, pow(uFall, 0.85)) * uZoom;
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
  int hits = 0;

  for (int i = 0; i < STEPS; i++) {
    float r = length(pos);
    if (r < 1.0) { captured = true; break; }
    if (r > 32.0 && dot(pos, dir) > 0.0) break;
    float dt = clamp(STEP * r, 0.025, 1.4);
    // light that grazes the hole loops round it: take shorter steps there or the thin ring breaks into dots
    if (r < 2.4) dt *= 0.4;
    dir += -1.5 * h2 * pos / pow(r, 5.0) * dt;
    vec3 nextPos = pos + dir * dt;
    // a third crossing and beyond is thinner than a pixel and only sparkles; the ring below stands in for it
    if (pos.y * nextPos.y < 0.0 && hits < 2) {
      vec4 d = disk(mix(pos, nextPos, pos.y / (pos.y - nextPos.y)), dir);
      col += d.rgb * (1.0 - alpha);
      alpha += d.a * (1.0 - alpha);
      if (d.a > 0.0) hits++;
    }
    pos = nextPos;
  }
  if (!captured) col += sky(normalize(dir)) * (1.0 - alpha);
  // the photon ring: light that circled the hole before escaping, always at 2.6 horizon radii
  float ring = exp(-pow((sqrt(h2) - 2.63) / 0.028, 2.0));
  col += vec3(1.0, 0.72, 0.42) * ring * 0.5 * (1.0 - alpha) * (1.0 - smoothstep(0.1, 0.5, uFall));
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

${develop}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float fit = min(1.0, uRes.x / uRes.y * 0.95);
  vec3 col = uInside > 0.5 ? inside(uv) : outside(uv / mix(fit, 1.0, uFall));
  if (uRaw < 0.5 && uInside < 0.5) col = develop(col);
  gl_FragColor = vec4(col, 1.0);
}
`;

// glare, as a camera would see it: shrink the picture step by step, then add the soft copies back
const down = `
precision highp float;
uniform sampler2D uMap;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(uMap, vUv + uTexel * vec2(-1, -1)).rgb + texture2D(uMap, vUv + uTexel * vec2(1, -1)).rgb
         + texture2D(uMap, vUv + uTexel * vec2(-1, 1)).rgb + texture2D(uMap, vUv + uTexel * vec2(1, 1)).rgb;
  gl_FragColor = vec4(c * 0.25, 1.0);
}
`;

const final = `
precision highp float;
uniform sampler2D uMap, uGlow;
varying vec2 vUv;
${develop}
void main() {
  vec3 c = texture2D(uMap, vUv).rgb + texture2D(uGlow, vUv).rgb * 0.16;
  // a pinch of grain hides banding in the dark
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(develop(c) + grain / 255.0, 1.0);
}
`;

const quad = `
attribute vec2 position, uv;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

export function createSky(renderer: Renderer, phone: boolean) {
  const gl = renderer.gl;
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    vertex,
    fragment: (phone ? "#define OCTAVES 4\n#define STEPS 170\n#define STEP 0.08\n" : "#define OCTAVES 5\n#define STEPS 320\n#define STEP 0.055\n") + fragment,
    uniforms: {
      uRes: { value: [1, 1] }, uLook: { value: [0, 0.14] }, uTime: { value: 0 }, uRaw: { value: 0 }, uZoom: { value: 1 },
      uFall: { value: 0 }, uInside: { value: 0 }, uDepth: { value: 0 }, uRush: { value: 0 },
    },
  });
  const scene = new Mesh(gl, { geometry, program });

  // glare needs high-range buffers; without them the picture is drawn straight to the screen
  const gl2 = gl as WebGL2RenderingContext;
  const hdr = renderer.isWebgl2 && !!gl.getExtension("EXT_color_buffer_float");
  const target = () => new RenderTarget(gl, { depth: false, type: gl2.HALF_FLOAT, format: gl.RGBA, internalFormat: gl2.RGBA16F });
  const full = hdr ? target() : null;
  const mips = hdr ? [target(), target(), target(), target(), target()] : [];

  const pass = (fragment: string, uniforms: Record<string, { value: unknown }>, add = false) => {
    const p = new Program(gl, { vertex: quad, fragment, uniforms, depthTest: false, depthWrite: false, transparent: add });
    if (add) p.setBlendFunc(gl.ONE, gl.ONE);
    return new Mesh(gl, { geometry, program: p });
  };
  const shrink = pass(down, { uMap: { value: null }, uTexel: { value: [0, 0] } });
  const spread = pass(down, { uMap: { value: null }, uTexel: { value: [0, 0] } }, true);
  const show = pass(final, { uMap: { value: null }, uGlow: { value: null } });

  const blur = (mesh: Mesh, from: RenderTarget, to: RenderTarget, clear: boolean) => {
    mesh.program.uniforms.uMap.value = from.texture;
    mesh.program.uniforms.uTexel.value = [1 / from.width, 1 / from.height];
    renderer.render({ scene: mesh, target: to, clear });
  };

  return {
    uniforms: program.uniforms,
    resize() {
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      program.uniforms.uRes.value = [w, h];
      full?.setSize(w, h);
      mips.forEach((m, i) => m.setSize(Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1))));
    },
    render(inside: boolean) {
      program.uniforms.uInside.value = inside ? 1 : 0;
      program.uniforms.uRaw.value = hdr && !inside ? 1 : 0;
      // the ride inside is a plain backdrop and needs no camera effects
      if (!full || inside) return renderer.render({ scene });
      renderer.render({ scene, target: full });
      mips.forEach((m, i) => blur(shrink, i ? mips[i - 1] : full, m, true));
      for (let i = mips.length - 1; i > 0; i--) blur(spread, mips[i], mips[i - 1], false);
      show.program.uniforms.uMap.value = full.texture;
      show.program.uniforms.uGlow.value = mips[0].texture;
      renderer.render({ scene: show });
    },
  };
}
