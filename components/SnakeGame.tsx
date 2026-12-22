"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GRID, newGame, sensors, tick, type Game, type QTable, type Snake } from "@/lib/snake";

const KEYS: Record<string, number> = { arrowup: 0, arrowright: 1, arrowdown: 2, arrowleft: 3, w: 0, d: 1, s: 2, a: 3 };
const PAD = [["Up", 0, "col-start-2", 0], ["Left", 3, "col-start-1", -90], ["Down", 2, "col-start-2", 180], ["Right", 1, "col-start-3", 90]] as const;
const SPEEDS = { Cruise: 220, Fast: 160, Warp: 110 };
const GOALS = [5, 10, 20];
const PX = 600;
const CELL = PX / GRID;
const YOU = "243,239,232";
const AGENT = "122,170,255";
const START = { x: 7, y: 3 };

type Phase = "idle" | "countdown" | "playing" | "paused" | "over";
const panel = "rounded-3xl border border-line bg-surface p-5";

function Choice<T extends string | number>({ label, options, value, onPick }: { label: string; options: T[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex gap-1">
        {options.map((o) => (
          <button key={o} aria-pressed={o === value} onClick={() => onPick(o)} className={`rounded-full px-3 py-1.5 text-xs ${o === value ? "bg-accent text-bg" : "text-muted hover:text-ink"}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

// draw one snake as a continuous comet trail, sliding between the last two positions
function trail(ctx: CanvasRenderingContext2D, before: Snake, now: Snake, t: number, rgb: string) {
  const at = now.body.map((c, i) => {
    const p = before.body[i] ?? c;
    return { x: (p.x + (c.x - p.x) * t + 0.5) * CELL, y: (p.y + (c.y - p.y) * t + 0.5) * CELL };
  });
  ctx.lineCap = "round";
  for (let i = at.length - 1; i > 0; i--) {
    ctx.strokeStyle = `rgba(${rgb},${1 - i * 0.22})`;
    ctx.lineWidth = CELL * (0.72 - i * 0.1);
    ctx.beginPath();
    ctx.moveTo(at[i].x, at[i].y);
    ctx.lineTo(at[i - 1].x, at[i - 1].y);
    ctx.stroke();
  }
  ctx.shadowColor = `rgb(${rgb})`;
  ctx.shadowBlur = 18;
  ctx.fillStyle = `rgb(${rgb})`;
  ctx.beginPath();
  ctx.arc(at[0].x, at[0].y, CELL * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

export default function SnakeGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const table = useRef<QTable | null>(null);
  const live = useRef<{ game: Game; before: Game; at: number }>(null);
  const queue = useRef<number[]>([]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [game, setGame] = useState<Game>(() => newGame(START));
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [speed, setSpeed] = useState<keyof typeof SPEEDS>("Cruise");
  const [goal, setGoal] = useState(10);
  const [vision, setVision] = useState(true);
  const [record, setRecord] = useState({ you: 0, agent: 0 });
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    fetch("/models/q_table.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json) => {
        table.current = json;
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
    const saved = setTimeout(() => {
      try {
        const value = JSON.parse(localStorage.getItem("snake-record") ?? "null");
        if (value) setRecord(value);
      } catch {}
    });
    return () => clearTimeout(saved);
  }, []);

  const start = useCallback(() => {
    const fresh = newGame();
    live.current = { game: fresh, before: fresh, at: 0 };
    queue.current = [];
    setGame(fresh);
    setCount(3);
    setPhase("countdown");
  }, []);

  // remember up to two turns, so quick corner moves are not lost
  const steer = useCallback((dir: number) => {
    const last = queue.current.at(-1) ?? live.current?.game.you.heading ?? 1;
    if (dir !== last && Math.abs(dir - last) !== 2 && queue.current.length < 2) queue.current.push(dir);
  }, []);

  useEffect(() => {
    if (phase !== "countdown") return;
    const timer = setTimeout(() => (count > 1 ? setCount(count - 1) : setPhase("playing")), 600);
    return () => clearTimeout(timer);
  }, [phase, count]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const name = e.key.toLowerCase();
      if (name in KEYS && (phase === "playing" || phase === "countdown")) {
        e.preventDefault();
        steer(KEYS[name]);
      } else if (name === " " && !(e.target as Element).closest("button")) {
        e.preventDefault();
        if (phase === "playing") setPhase("paused");
        else if (phase === "paused") setPhase("playing");
        else if (phase !== "countdown" && status === "ready") start();
      }
    };
    const hide = () => document.hidden && setPhase((p) => (p === "playing" ? "paused" : p));
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [phase, status, start, steer]);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => {
      const current = live.current!.game;
      const next = tick(table.current!, current, queue.current.shift() ?? current.you.heading, goal);
      live.current = { game: next, before: current, at: performance.now() };
      setGame(next);
      if (!next.over) return;
      setPhase("over");
      if (next.over === "Both crashed.") return;
      setRecord((r) => {
        const updated = next.over === "You win." ? { ...r, you: r.you + 1 } : { ...r, agent: r.agent + 1 };
        try {
          localStorage.setItem("snake-record", JSON.stringify(updated));
        } catch {}
        return updated;
      });
    }, SPEEDS[speed]);
    return () => clearInterval(timer);
  }, [phase, speed, goal]);

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    let frame = 0;
    const draw = (time: number) => {
      const shown = live.current ?? { game, before: game, at: 0 };
      const now = shown.game;
      const t = phase === "playing" ? Math.min(1, (time - shown.at) / SPEEDS[speed]) : 1;
      // keep a crash on the board instead of sliding through the wall
      const before = now.over ? now : shown.before;
      ctx.clearRect(0, 0, PX, PX);
      ctx.fillStyle = "rgba(166,163,174,0.22)";
      for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) ctx.fillRect((x + 0.5) * CELL - 1, (y + 0.5) * CELL - 1, 2, 2);

      if (vision) {
        sensors(now).forEach(({ cell, danger }) => {
          ctx.strokeStyle = danger ? "rgba(255,110,90,0.9)" : `rgba(${AGENT},0.4)`;
          ctx.fillStyle = danger ? "rgba(255,110,90,0.18)" : `rgba(${AGENT},0.07)`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cell.x * CELL + 3, cell.y * CELL + 3, CELL - 6, CELL - 6, 8);
          ctx.fill();
          ctx.stroke();
        });
        ctx.setLineDash([3, 9]);
        ctx.strokeStyle = `rgba(${AGENT},0.35)`;
        ctx.beginPath();
        ctx.moveTo((now.agent.body[0].x + 0.5) * CELL, (now.agent.body[0].y + 0.5) * CELL);
        ctx.lineTo((now.food.x + 0.5) * CELL, (now.food.y + 0.5) * CELL);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // the food is a small star
      const pulse = 1 + 0.15 * Math.sin(time / 220);
      ctx.save();
      ctx.translate((now.food.x + 0.5) * CELL, (now.food.y + 0.5) * CELL);
      ctx.shadowColor = "#ffad5c";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "#ffad5c";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = (i % 2 ? 0.12 : 0.36) * CELL * pulse;
        ctx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
      }
      ctx.fill();
      ctx.restore();

      trail(ctx, before.agent, now.agent, t, AGENT);
      trail(ctx, before.you, now.you, t, YOU);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [game, phase, speed, vision]);

  const values = game.values;
  const chosen = values ? values.indexOf(Math.max(...values)) : -1;
  const low = values ? Math.min(...values) : 0;
  const range = values ? Math.max(...values) - low || 1 : 1;
  const busy = phase === "playing" || phase === "countdown" || phase === "paused";

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.45fr_1fr]">
      <div className={panel}>
        <div className="grid grid-cols-2 gap-4">
          {([["You", game.you.score, YOU], ["Agent", game.agent.score, AGENT]] as const).map(([name, score, rgb]) => (
            <div key={name}>
              <p className="flex items-baseline justify-between text-sm" style={{ color: `rgb(${rgb})` }}>
                {name}
                <span className="font-display text-3xl tabular-nums">{score}<span className="text-sm text-muted">/{goal}</span></span>
              </p>
              <div className="mt-1 h-1 rounded-full bg-line">
                <div className="h-full rounded-full transition-[width]" style={{ width: `${(score / goal) * 100}%`, background: `rgb(${rgb})` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="relative mx-auto mt-4 max-w-[560px]">
          <canvas
            ref={canvas}
            width={PX}
            height={PX}
            aria-label="Snake arena"
            className={`aspect-square w-full rounded-2xl border border-line bg-black ${busy ? "touch-none" : ""}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              swipe.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!swipe.current) return;
              const dx = e.clientX - swipe.current.x, dy = e.clientY - swipe.current.y;
              if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
              steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
              swipe.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={() => (swipe.current = null)}
          />
          {phase !== "playing" && (
            <div className={`absolute inset-0 grid place-content-center justify-items-center gap-4 rounded-2xl text-center ${phase === "countdown" ? "" : "bg-black/70"}`}>
              {phase === "countdown" ? (
                <p className="font-display text-8xl text-accent" role="status">{count}</p>
              ) : (
                <>
                  <p className="font-display text-3xl" role="status">
                    {status === "failed" ? "The Q-table did not load." : phase === "paused" ? "Paused" : (game.over ?? "Race to the stars")}
                  </p>
                  {phase === "idle" && <p className="px-6 text-sm text-muted">You are white. The agent is blue.</p>}
                  <button onClick={phase === "paused" ? () => setPhase("playing") : start} disabled={status !== "ready"} className="btn bg-accent text-bg disabled:opacity-50">
                    {phase === "paused" ? "Resume" : phase === "over" ? "Rematch" : "Launch"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 justify-center gap-2 [@media(pointer:fine)]:hidden">
          {PAD.map(([label, dir, col, angle]) => (
            <button key={label} aria-label={label} onPointerDown={() => steer(dir)} className={`${col} grid touch-manipulation place-items-center rounded-2xl border border-line py-4 active:bg-line`}>
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ rotate: `${angle}deg` }}><path d="M6 15l6-6 6 6" /></svg>
            </button>
          ))}
        </div>
        <p className="mt-3 hidden text-center text-xs text-muted [@media(pointer:fine)]:block">Arrows or WASD to steer. Space to pause.</p>
      </div>

      <div className="grid gap-4">
        <div className={`${panel} space-y-4`}>
          <Choice label="Speed" options={Object.keys(SPEEDS) as (keyof typeof SPEEDS)[]} value={speed} onPick={setSpeed} />
          <div className={busy ? "pointer-events-none opacity-40" : ""}>
            <Choice label="Goal" options={GOALS} value={goal} onPick={(g) => !busy && setGoal(g)} />
          </div>
          <Choice label="Agent vision" options={["On", "Off"]} value={vision ? "On" : "Off"} onPick={(v) => setVision(v === "On")} />
        </div>
        <div className={panel}>
          <p className="text-sm">What the agent is thinking</p>
          <p className="mt-1 text-xs text-muted">Its learned value for each move. The longest bar is taken.</p>
          <ul className="mt-4 space-y-3">
            {["Turn left", "Straight", "Turn right"].map((name, i) => (
              <li key={name} className="text-xs tabular-nums">
                <p className={`flex justify-between ${i === chosen ? "text-ink" : "text-muted"}`}>
                  <span>{name}</span>
                  <span>{values ? values[i].toFixed(2) : "-"}</span>
                </p>
                <div className="mt-1 h-2 rounded-full bg-line/60">
                  <div className={`h-full rounded-full transition-[width] ${i === chosen ? "bg-[#7aaaff]" : "bg-muted/60"}`} style={{ width: values ? `${8 + (92 * (values[i] - low)) / range}%` : 0 }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${panel} flex items-center justify-between text-sm`}>
          <span className="text-muted">Matches won</span>
          <span className="tabular-nums">You {record.you} <span className="mx-2 text-muted">:</span> <span className="text-[#7aaaff]">{record.agent} Agent</span></span>
        </div>
      </div>
    </div>
  );
}
