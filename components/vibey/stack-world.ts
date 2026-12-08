import { GAME_W } from "@/components/vibey/game-core";

/** 선물 쌓기의 규칙과 난이도. 시간 단위는 60fps 기준 프레임 */

export type Gift = { x: number; w: number; floor: number };
type Scrap = Gift & { y: number; vy: number };

export const GIFT_H = 24;
const START_W = 92;
/** 이만큼 안쪽이면 딱 맞은 것으로 쳐준다 */
const PERFECT = 3;
/** 딱 맞추기를 이어가면 3번째부터 조금씩 다시 넓어진다 */
const REGROW_FROM = 3;
const REGROW = 5;

const speedAt = (floor: number) => Math.min(8, 1.4 + floor * 0.07);

function nextGift(floor: number, w: number) {
  const fromLeft = floor % 2 === 1;
  return {
    x: fromLeft ? 0 : GAME_W - w,
    w,
    floor,
    vx: speedAt(floor) * (fromLeft ? 1 : -1),
  };
}

export function newStackWorld() {
  return {
    t: 0,
    /** 아래에서 위 순서. 0번은 바닥 */
    gifts: [{ x: (GAME_W - START_W) / 2, w: START_W, floor: 0 }] as Gift[],
    moving: nextGift(1, START_W),
    scraps: [] as Scrap[],
    /** 카메라가 올라간 층수 (부드럽게 따라간다) */
    camera: 0,
    perfects: 0,
    /** "딱 맞음" 글자가 남은 시간 */
    cheer: 0,
    over: false,
  };
}
export type StackWorld = ReturnType<typeof newStackWorld>;

export const stackScore = (w: StackWorld) => w.gifts.length - 1;

function drop(w: StackWorld) {
  const below = w.gifts[w.gifts.length - 1];
  const m = w.moving;
  const off = m.x - below.x;

  if (Math.abs(off) >= below.w) {
    w.over = true;
    w.scraps.push({ x: m.x, w: m.w, floor: m.floor, y: 0, vy: 0 });
    return;
  }

  const placed: Gift = { x: below.x, w: below.w, floor: m.floor };
  if (Math.abs(off) <= PERFECT) {
    w.perfects += 1;
    w.cheer = 40;
    if (w.perfects >= REGROW_FROM) {
      placed.w = Math.min(START_W, below.w + REGROW);
      placed.x = Math.max(
        0,
        Math.min(GAME_W - placed.w, below.x - (placed.w - below.w) / 2),
      );
    }
  } else {
    w.perfects = 0;
    placed.w = below.w - Math.abs(off);
    placed.x = Math.max(m.x, below.x);
    w.scraps.push({
      x: off > 0 ? below.x + below.w : m.x,
      w: Math.abs(off),
      floor: m.floor,
      y: 0,
      vy: 0,
    });
  }
  w.gifts.push(placed);
  w.moving = nextGift(m.floor + 1, placed.w);
}

export function stepStack(w: StackWorld, dt: number, press: boolean) {
  w.t += dt;
  w.cheer = Math.max(0, w.cheer - dt);
  for (const s of w.scraps) {
    s.vy += 0.35 * dt;
    s.y += s.vy * dt;
  }
  w.scraps = w.scraps.filter((s) => s.y < 400);
  w.camera += (stackScore(w) - w.camera) * Math.min(1, 0.12 * dt);
  if (w.over) return;

  // 화면에 보이던 자리에 그대로 놓이도록 움직이기 전에 먼저 놓는다
  if (press) {
    drop(w);
    return;
  }
  const m = w.moving;
  m.x += m.vx * dt;
  if (m.x <= 0) {
    m.x = 0;
    m.vx = Math.abs(m.vx);
  } else if (m.x >= GAME_W - m.w) {
    m.x = GAME_W - m.w;
    m.vx = -Math.abs(m.vx);
  }
}
