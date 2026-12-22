// Forward pass of the network in scripts/train_digits.py: Dense, BatchNorm, ReLU ... Softmax
type Layer = { in: number; out: number; scale: number; w: string; b: number[]; gamma?: number[]; beta?: number[]; mean?: number[]; var?: number[] };
export type Model = { accuracy: number; layers: (Layer & { weights: Int8Array })[] };

export function parseModel(json: { accuracy: number; layers: Layer[] }): Model {
  return {
    accuracy: json.accuracy,
    layers: json.layers.map((l) => ({ ...l, weights: new Int8Array(Uint8Array.from(atob(l.w), (c) => c.charCodeAt(0)).buffer) })),
  };
}

// returns the digit probabilities and the activations of each hidden layer
export function predict(model: Model, pixels: Float32Array) {
  let x = Array.from(pixels);
  const hidden: number[][] = [];
  for (const l of model.layers) {
    const out = l.b.slice();
    for (let i = 0; i < l.in; i++) {
      if (x[i] === 0) continue;
      for (let j = 0; j < l.out; j++) out[j] += x[i] * l.weights[i * l.out + j] * l.scale;
    }
    x = l.gamma ? out.map((v, j) => Math.max(0, (l.gamma![j] * (v - l.mean![j])) / Math.sqrt(l.var![j] + 1e-8) + l.beta![j])) : out;
    if (l.gamma) hidden.push(x);
  }
  const top = Math.max(...x);
  const exp = x.map((v) => Math.exp(v - top));
  const sum = exp.reduce((a, v) => a + v, 0);
  return { probs: exp.map((v) => v / sum), hidden };
}

// Prepare a drawing the way MNIST was prepared: crop, fit into 20x20, centre by mass in 28x28
export function toInput(source: HTMLCanvasElement): Float32Array | null {
  const { width, height } = source;
  const data = source.getContext("2d")!.getImageData(0, 0, width, height).data;
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 20) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
  if (x1 < 0) return null;

  const w = x1 - x0 + 1, h = y1 - y0 + 1, s = 20 / Math.max(w, h);
  const small = document.createElement("canvas");
  small.width = small.height = 28;
  const ctx = small.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, x0, y0, w, h, (28 - w * s) / 2, (28 - h * s) / 2, w * s, h * s);
  const alpha = ctx.getImageData(0, 0, 28, 28).data;

  let mass = 0, cx = 0, cy = 0;
  for (let i = 0; i < 784; i++) {
    const a = alpha[i * 4 + 3];
    mass += a; cx += (i % 28) * a; cy += Math.floor(i / 28) * a;
  }
  const dx = Math.round(13.5 - cx / mass), dy = Math.round(13.5 - cy / mass);
  const result = new Float32Array(784);
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      const sx = x - dx, sy = y - dy;
      if (sx >= 0 && sx < 28 && sy >= 0 && sy < 28) result[y * 28 + x] = alpha[(sy * 28 + sx) * 4 + 3] / 255;
    }
  return result;
}
