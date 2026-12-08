import type { GameInput } from "@/components/vibey/game-core";

/** 눈싸움의 규칙과 난이도. 시간 단위는 60fps 기준 프레임 */

export type Target = "snowman" | "gold" | "teacher";
type Pop = { hole: number; kind: Target; age: number; stay: number };
type Splash = {
  x: number;
  y: number;
  text: string;
  life: number;
  bad: boolean;
};

export const ROUND = 30 * 60;
/** 3×3 눈구멍. 왼쪽 위부터 1~9번 */
export const HOLES = Array.from({ length: 9 }, (_, i) => ({
  x: 44 + (i % 3) * 76,
  y: 128 + Math.floor(i / 3) * 96,
}));
const HIT_W = 36;
const HIT_TOP = 66;
const HIT_BOTTOM = 20;
const POINTS: Record<Target, number> = { snowman: 1, gold: 3, teacher: -5 };

export function newSnowballWorld() {
  return {
    t: 0,
    spawn: 20,
    pops: [] as Pop[],
    splashes: [] as Splash[],
    score: 0,
    combo: 0,
    over: false,
  };
}
export type SnowballWorld = ReturnType<typeof newSnowballWorld>;

function spawnPop(w: SnowballWorld, progress: number) {
  const free = HOLES.map((_, i) => i).filter(
    (i) => !w.pops.some((p) => p.hole === i),
  );
  if (free.length === 0) return;
  const r = Math.random();
  const kind: Target =
    r < 0.1 ? "gold" : r < 0.32 + progress * 0.1 ? "teacher" : "snowman";
  w.pops.push({
    hole: free[Math.floor(Math.random() * free.length)],
    kind,
    age: 0,
    stay: (80 - progress * 36) * (kind === "gold" ? 0.75 : 1),
  });
}

function pressedHole(input: GameInput): number {
  if (input.digit !== null) return input.digit - 1;
  const at = input.pressAt;
  if (!at) return -1;
  return HOLES.findIndex(
    (h) =>
      Math.abs(h.x - at.x) <= HIT_W &&
      at.y >= h.y - HIT_TOP &&
      at.y <= h.y + HIT_BOTTOM,
  );
}

function throwAt(w: SnowballWorld, hole: number) {
  const { x, y } = HOLES[hole];
  const target = w.pops.find((p) => p.hole === hole);
  if (!target) {
    // 빈 곳을 마구 누르면 콤보가 끊긴다
    w.combo = 0;
    w.splashes.push({ x, y: y - 14, text: "", life: 18, bad: false });
    return;
  }
  w.pops = w.pops.filter((p) => p !== target);
  const bad = target.kind === "teacher";
  w.combo = bad ? 0 : w.combo + 1;
  const gain = POINTS[target.kind] * (w.combo >= 10 ? 2 : 1);
  w.score = Math.max(0, w.score + gain);
  w.splashes.push({
    x,
    y: y - 26,
    text: gain > 0 ? `+${gain}` : String(gain),
    life: 34,
    bad,
  });
}

export function stepSnowball(w: SnowballWorld, dt: number, input: GameInput) {
  if (w.over) return;
  const hole = pressedHole(input);
  if (hole >= 0) throwAt(w, hole);

  w.t += dt;
  const progress = Math.min(1, w.t / ROUND);
  w.spawn -= dt;
  if (w.spawn <= 0) {
    w.spawn = 42 - progress * 24;
    spawnPop(w, progress);
  }
  for (const p of w.pops) p.age += dt;
  w.pops = w.pops.filter((p) => p.age < p.stay);
  for (const s of w.splashes) s.life -= dt;
  w.splashes = w.splashes.filter((s) => s.life > 0);
  if (w.t >= ROUND) w.over = true;
}
