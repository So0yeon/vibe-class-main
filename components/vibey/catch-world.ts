import {
  GAME_H,
  GAME_W,
  steer,
  type GameInput,
} from "@/components/vibey/game-core";

/** 눈송이 받기의 규칙과 난이도. 시간 단위는 60fps 기준 프레임 */

export type Kind = "snow" | "gift" | "coal";
export type Item = {
  x: number;
  y: number;
  vy: number;
  kind: Kind;
  spin: number;
};
type Pop = { x: number; y: number; text: string; life: number; bad?: boolean };

export const LIVES = 3;
export const PLAYER_Y = 296;
/** 하트를 잃은 뒤 잠깐은 또 잃지 않는다 */
const MERCY = 45;
const LEVEL_FRAMES = 12 * 60;
const CATCH_TOP = PLAYER_Y + 4;
const CATCH_BOTTOM = PLAYER_Y + 40;
const CATCH_HALF = 24;

export function newCatchWorld() {
  return {
    x: GAME_W / 2,
    t: 0,
    spawn: 0,
    items: [] as Item[],
    pops: [] as Pop[],
    score: 0,
    combo: 0,
    lives: LIVES,
    hurt: 0,
  };
}
export type CatchWorld = ReturnType<typeof newCatchWorld>;

/** 연속으로 받으면 점수가 2배, 3배 */
export function comboMultiplier(combo: number) {
  return combo >= 30 ? 3 : combo >= 10 ? 2 : 1;
}

const keySpeed = (sec: number) => Math.min(7, 4.2 + sec * 0.03);
const fallSpeed = (sec: number) => Math.min(9, 1.7 + sec * 0.045);
const spawnGap = (sec: number) => Math.max(15, 46 - sec * 0.42);

function pickKind(sec: number): Kind {
  const r = Math.random();
  if (r < 0.1) return "gift";
  if (r < 0.1 + Math.min(0.35, 0.16 + sec * 0.002)) return "coal";
  return "snow";
}

/** 바이비 높이까지 남은 프레임 */
const arrival = (it: Item) => (CATCH_TOP - it.y) / it.vy;

/**
 * 놓치면 하트를 잃으므로 억울한 배치는 걸러낸다.
 * - 눈송이끼리: 키보드로도 이어서 받을 수 있는 거리
 * - 눈송이와 석탄: 동시에 떨어지면 옆으로 충분히 떨어뜨린다
 */
function isFair(next: Item, items: Item[], speed: number) {
  return items.every((it) => {
    const dx = Math.abs(it.x - next.x);
    const gap = Math.abs(arrival(it) - arrival(next));
    if (it.kind === "snow" && next.kind === "snow")
      return dx <= CATCH_HALF + gap * speed * 0.8;
    const coalMeetsSnow =
      (it.kind === "coal" && next.kind === "snow") ||
      (it.kind === "snow" && next.kind === "coal");
    return !coalMeetsSnow || gap > 30 || dx >= 56;
  });
}

function spawnItem(w: CatchWorld, sec: number) {
  const kind = pickKind(sec);
  for (let i = 0; i < 20; i++) {
    const item: Item = {
      x: 12 + Math.random() * (GAME_W - 24),
      y: -12,
      vy: fallSpeed(sec) * (1 + Math.random() * 0.25),
      kind,
      spin: Math.random() * Math.PI,
    };
    if (isFair(item, w.items, keySpeed(sec))) {
      w.items.push(item);
      return;
    }
  }
}

function loseLife(w: CatchWorld, x: number, text: string) {
  w.combo = 0;
  if (w.hurt > 0) return;
  w.lives -= 1;
  w.hurt = MERCY;
  w.pops.push({ x, y: PLAYER_Y, text, life: 40, bad: true });
}

export function stepCatch(w: CatchWorld, dt: number, input: GameInput) {
  if (w.lives <= 0) return;
  const level = Math.floor(w.t / LEVEL_FRAMES);
  w.t += dt;
  const sec = w.t / 60;
  if (Math.floor(w.t / LEVEL_FRAMES) > level) {
    w.pops.push({ x: GAME_W / 2, y: 120, text: "눈발이 거세져요!", life: 70 });
  }
  w.x = Math.max(
    22,
    Math.min(GAME_W - 22, steer(w.x, input, dt, keySpeed(sec))),
  );
  w.hurt = Math.max(0, w.hurt - dt);

  w.spawn -= dt;
  if (w.spawn <= 0) {
    w.spawn = spawnGap(sec);
    spawnItem(w, sec);
  }

  w.items = w.items.filter((it) => {
    it.y += it.vy * dt;
    it.spin += 0.03 * dt;
    const caught =
      Math.abs(it.x - w.x) < CATCH_HALF &&
      it.y > CATCH_TOP &&
      it.y < CATCH_BOTTOM;
    if (caught) {
      if (it.kind === "coal") {
        loseLife(w, w.x, "앗!");
      } else {
        w.combo += 1;
        const gain = (it.kind === "gift" ? 5 : 1) * comboMultiplier(w.combo);
        w.score += gain;
        w.pops.push({ x: it.x, y: PLAYER_Y, text: `+${gain}`, life: 36 });
      }
      return false;
    }
    if (it.kind === "snow" && it.y >= CATCH_BOTTOM) {
      loseLife(w, Math.max(24, Math.min(GAME_W - 24, it.x)), "놓쳤다!");
      return false;
    }
    return it.y < GAME_H + 20;
  });

  for (const p of w.pops) {
    p.life -= dt;
    p.y -= 0.6 * dt;
  }
  w.pops = w.pops.filter((p) => p.life > 0);
}
