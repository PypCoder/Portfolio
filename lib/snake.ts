// Board rules the Q-table was trained on. A newly trained table must use the same, or change them here.
export const GRID = 15;
export const LENGTH = 4; // snakes never grow

export type Cell = { x: number; y: number };
export type Snake = { body: Cell[]; heading: number; score: number };
export type Game = { you: Snake; agent: Snake; food: Cell; over: string | null; values: number[] | null };
export type QTable = Record<string, number[]>;

// headings: 0 up, 1 right, 2 down, 3 left
const STEP = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
// actions in table order: left, straight, right
const TURN = [-1, 0, 1];

const move = (c: Cell, h: number) => ({ x: c.x + STEP[h].x, y: c.y + STEP[h].y });
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const outside = (c: Cell) => c.x < 0 || c.y < 0 || c.x >= GRID || c.y >= GRID;
// tails move out of the way this tick, so they are not a danger
const blocked = (c: Cell, a: Snake, b: Snake) => outside(c) || [a, b].some((s) => s.body.slice(0, -1).some((p) => same(p, c)));

function food(a: Snake, b: Snake): Cell {
  const free: Cell[] = [];
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) if (![...a.body, ...b.body].some((p) => same(p, { x, y }))) free.push({ x, y });
  return free[Math.floor(Math.random() * free.length)];
}

function snake(x: number, heading: number): Snake {
  const body = Array.from({ length: LENGTH }, (_, i) => ({ x: x - STEP[heading].x * i, y: 7 }));
  return { body, heading, score: 0 };
}

// pass firstFood to avoid randomness while the page is prerendered
export function newGame(firstFood?: Cell): Game {
  const you = snake(3, 1);
  const agent = snake(GRID - 4, 3);
  return { you, agent, food: firstFood ?? food(you, agent), over: null, values: null };
}

function choose(table: QTable, game: Game): { heading: number; values: number[] | null } {
  const { agent, you, food: f } = game;
  const head = agent.body[0];
  const other = you.body[0];
  const danger = (action: number) => blocked(move(head, (agent.heading + TURN[action] + 4) % 4), agent, you);
  const key = [
    danger(1), danger(0), danger(2),
    f.y < head.y, f.y > head.y, f.x < head.x, f.x > head.x,
    other.y < head.y, other.y > head.y, other.x < head.x, other.x > head.x,
    agent.heading,
  ].join(",");
  const values = table[key] ?? null;
  // a state never seen in training: take any safe move
  const action = values ? values.indexOf(Math.max(...values)) : ([1, 0, 2].find((a) => !danger(a)) ?? 1);
  return { heading: (agent.heading + TURN[action] + 4) % 4, values };
}

export function tick(table: QTable, game: Game, wanted: number, win = 10): Game {
  const choice = choose(table, game);
  const reverse = Math.abs(wanted - game.you.heading) === 2;
  const advance = (s: Snake, heading: number): Snake => ({ ...s, heading, body: [move(s.body[0], heading), ...s.body.slice(0, -1)] });
  const you = advance(game.you, reverse ? game.you.heading : wanted);
  const agent = advance(game.agent, choice.heading);

  const dead = (s: Snake, o: Snake) => {
    const h = s.body[0];
    return outside(h) || s.body.slice(1).some((p) => same(p, h)) || o.body.some((p) => same(p, h));
  };
  const youDead = dead(you, agent);
  const agentDead = dead(agent, you);
  let next = game.food;
  let over = youDead && agentDead ? "Both crashed." : youDead ? "The agent wins." : agentDead ? "You win." : null;

  if (!over) {
    for (const s of [you, agent]) if (same(s.body[0], game.food)) s.score++;
    if (you.score + agent.score > game.you.score + game.agent.score) next = food(you, agent);
    if (you.score >= win) over = "You win.";
    if (agent.score >= win) over = "The agent wins.";
  }
  return { you, agent, food: next, over, values: choice.values };
}

// What the agent senses: the cell to its left, ahead and right, and whether each is deadly
export function sensors({ agent, you }: Game) {
  return TURN.map((turn) => {
    const cell = move(agent.body[0], (agent.heading + turn + 4) % 4);
    return { cell, danger: blocked(cell, agent, you) };
  });
}
