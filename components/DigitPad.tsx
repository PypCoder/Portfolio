"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { parseModel, predict, toInput, type Model } from "@/lib/digits";

type Point = { x: number; y: number };
const SIZE = 280;
const panel = "rounded-3xl border border-line bg-surface p-5 sm:p-6";
const chip = "rounded-full border border-line px-4 py-2 text-xs transition-colors hover:border-accent disabled:opacity-40";

function Activations({ values, columns, label }: { values: number[]; columns: number; label: string }) {
  const max = Math.max(...values, 1);
  return (
    <div>
      <p className="mb-2 text-xs text-muted">{label}</p>
      <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }} aria-hidden="true">
        {values.map((v, i) => (
          <span key={i} className="aspect-square rounded-[1px] bg-accent" style={{ opacity: 0.08 + (0.92 * v) / max }} />
        ))}
      </div>
    </div>
  );
}

export default function DigitPad() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const seen = useRef<HTMLCanvasElement>(null);
  const model = useRef<Model | null>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef(false);
  const lastGuess = useRef(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof predict> | null>(null);
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(3);
  const [tally, setTally] = useState({ hit: 0, tries: 0 });
  const [judged, setJudged] = useState(false);

  useEffect(() => {
    fetch("/models/digits.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json) => {
        model.current = parseModel(json);
        setAccuracy(model.current.accuracy);
      })
      .catch(() => setFailed(true));
  }, []);

  function paint() {
    const ctx = canvas.current!.getContext("2d", { willReadFrequently: true })!;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#f3efe8";
    ctx.lineWidth = 22;
    ctx.lineCap = ctx.lineJoin = "round";
    for (const s of strokes.current) {
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (const p of s) ctx.lineTo(p.x + 0.01, p.y);
      ctx.stroke();
    }
  }

  function guess() {
    const input = strokes.current.length ? toInput(canvas.current!) : null;
    const view = seen.current!.getContext("2d")!;
    const image = view.createImageData(28, 28);
    input?.forEach((v, i) => image.data.set([243, 239, 232, v * 255], i * 4));
    view.putImageData(image, 0, 0);
    setResult(input && model.current ? predict(model.current, input) : null);
  }

  function refresh() {
    paint();
    guess();
    setCount(strokes.current.length);
  }

  function clear() {
    strokes.current = [];
    setJudged(false);
    refresh();
  }

  function undo() {
    strokes.current.pop();
    refresh();
  }

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * SIZE, y: ((e.clientY - box.top) / box.height) * SIZE };
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    refresh();
  };

  const probs = result?.probs;
  const best = probs ? probs.indexOf(Math.max(...probs)) : null;
  const sure = best === null ? 0 : probs![best];

  function submit() {
    setTally((t) => ({ hit: t.hit + (best === target ? 1 : 0), tries: t.tries + 1 }));
    setJudged(true);
  }

  function nextTarget() {
    setTarget((t) => (t + 1 + Math.floor(Math.random() * 9)) % 10);
    clear();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]" onKeyDown={(e) => e.key === "Escape" && clear()}>
      <div className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>
            Challenge: draw a <span className="font-display text-2xl text-accent">{target}</span>
          </p>
          <p className="text-sm text-muted tabular-nums">
            Read correctly {tally.hit} of {tally.tries}
          </p>
        </div>
        <div className="relative mx-auto mt-4 aspect-square w-full max-w-[420px]">
          <canvas
            ref={canvas}
            width={SIZE}
            height={SIZE}
            aria-label={`Drawing area. Draw the digit ${target}.`}
            tabIndex={0}
            className="size-full cursor-crosshair touch-none rounded-2xl border border-line bg-black"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              setJudged(false);
              strokes.current.push([point(e)]);
              paint();
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              strokes.current.at(-1)!.push(point(e));
              paint();
              // live reading while the pen is down
              if (e.timeStamp - lastGuess.current > 90) {
                lastGuess.current = e.timeStamp;
                guess();
              }
            }}
            onPointerUp={end}
            onPointerCancel={end}
          />
          {/* alignment guide */}
          <div className="pointer-events-none absolute inset-[14%] rounded-xl border border-dashed border-line" />
          {!count && !result && <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-muted">Draw here</p>}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button className={chip} onClick={undo} disabled={!count}>Undo</button>
          <button className={chip} onClick={clear} disabled={!count}>Clear</button>
          <button className={chip} onClick={submit} disabled={!count || judged || best === null}>Check answer</button>
          <button className={chip} onClick={nextTarget}>New challenge</button>
        </div>
        <p role="status" className="mt-3 min-h-5 text-center text-sm">
          {judged && (best === target ? <span className="text-accent">Correct. It read your {target}.</span> : `It read ${best}, not ${target}.`)}
        </p>
      </div>

      <div className="grid content-start gap-4">
        <div className={panel}>
          <div className="flex items-center gap-5">
            <p className="w-16 text-center font-display text-7xl text-accent">{best ?? "?"}</p>
            <div>
              <p>{failed ? "The model did not load." : best === null ? "Waiting for a digit" : sure > 0.9 ? "Confident" : sure > 0.6 ? "Fairly sure" : "Not sure"}</p>
              <p className="text-sm text-muted tabular-nums">{best === null ? (accuracy ? `${accuracy}% on the MNIST test set` : "Loading model") : `${(sure * 100).toFixed(1)}% probability`}</p>
            </div>
          </div>
          <ul className="mt-5 space-y-1.5">
            {Array.from({ length: 10 }, (_, d) => (
              <li key={d} className="flex items-center gap-3 text-xs text-muted tabular-nums">
                <span className="w-2">{d}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line/60">
                  <span className={`block h-full rounded-full transition-[width] duration-200 ${d === best ? "bg-accent" : "bg-muted"}`} style={{ width: `${(probs?.[d] ?? 0) * 100}%` }} />
                </span>
                <span className="w-9 text-right">{Math.round((probs?.[d] ?? 0) * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={panel}>
          <p className="text-sm">Inside the network</p>
          <div className="mt-4 grid grid-cols-[1fr_1.4fr_1fr] items-start gap-4">
            <div>
              <p className="mb-2 text-xs text-muted">Input 28x28</p>
              <canvas ref={seen} width={28} height={28} className="aspect-square w-full rounded border border-line bg-black [image-rendering:pixelated]" />
            </div>
            <Activations label="256 neurons" columns={16} values={result?.hidden[0] ?? Array(256).fill(0)} />
            <Activations label="128 neurons" columns={8} values={result?.hidden[1] ?? Array(128).fill(0)} />
          </div>
        </div>
      </div>
    </div>
  );
}
