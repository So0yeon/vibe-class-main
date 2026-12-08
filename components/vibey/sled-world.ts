import {
  GAME_H,
  GAME_W,
  steer,
  type GameInput,
} from "@/components/vibey/game-core";

/** 바이비 썰매의 규칙과 난이도. 시간 단위는 60fps 기준 프레임, 거리 20 = 1m */

export type Thing = { x: number; y: number; kind: "tree" | "rock" | "gift" };

export const SLED_Y = 84;
export const GIFT_BONUS = 10;
const ROW_GAP = 82;
const SLOT = 30;
const HIT_X = 17;
const KEY_SPEED = 5;

/** 계속 빨라져서 언젠가는 부딪힌다 */
const speedAt = (sec: number) => Math.min(14, 1.9 + sec * 0.065);
/** 나무 사이 빈길의 절반 폭 */
const laneAt = (sec: number) => Math.max(27, 58 - sec * 0.5);

export function newSledWorld() {
  return {
    t: 0,
    x: GAME_W / 2,
    /** 기울기 (-1 왼쪽 ~ 1 오른쪽) */
    lean: 0,
    dist: 0,
    bonus: 0,
    things: [] as Thing[],
    /** 다음 줄이 나올 때까지 남은 거리 */
    nextRow: 0,
    /** 항상 지나갈 수 있게 비워두는 길의 가운데 */
    lane: GAME_W / 2,
    cheer: 0,
    over: false,
  };
}
export type SledWorld = ReturnType<typeof newSledWorld>;

export const sledScore = (w: SledWorld) => Math.floor(w.dist / 20) + w.bonus;

function addRow(w: SledWorld, sec: number, y: number) {
  // 빈길은 키보드로도 따라갈 수 있는 만큼만 옆으로 옮긴다
  const reach = Math.min(100, (ROW_GAP / speedAt(sec)) * KEY_SPEED * 0.7);
  const lane = w.lane + (Math.random() * 2 - 1) * reach;
  w.lane = Math.max(30, Math.min(GAME_W - 30, lane));

  const half = laneAt(sec);
  const density = Math.min(0.95, 0.25 + sec * 0.013);
  for (let x = 12; x < GAME_W; x += SLOT) {
    if (Math.abs(x - w.lane) < half || Math.random() > density) continue;
    w.things.push({ x, y, kind: Math.random() < 0.7 ? "tree" : "rock" });
  }
  if (Math.random() < 0.3) {
    w.things.push({
      x: 24 + Math.random() * (GAME_W - 48),
      y: y + ROW_GAP / 2,
      kind: "gift",
    });
  }
}

export function stepSled(w: SledWorld, dt: number, input: GameInput) {
  if (w.over) return;
  w.t += dt;
  w.cheer = Math.max(0, w.cheer - dt);
  const sec = w.t / 60;
  const move = speedAt(sec) * dt;
  w.dist += move;

  const x = Math.max(
    16,
    Math.min(GAME_W - 16, steer(w.x, input, dt, KEY_SPEED)),
  );
  const lean = Math.max(-1, Math.min(1, (x - w.x) / 4));
  w.lean += (lean - w.lean) * Math.min(1, 0.25 * dt);
  w.x = x;

  w.nextRow -= move;
  while (w.nextRow <= 0) {
    addRow(w, sec, GAME_H + 40 + w.nextRow);
    w.nextRow += ROW_GAP;
  }

  w.things = w.things.filter((it) => {
    const before = it.y;
    it.y -= move;
    // 빨라져도 뚫고 지나가지 않게 이번에 지나온 구간 전체로 판정한다
    const passing = before >= SLED_Y - 6 && it.y <= SLED_Y + 10;
    if (it.kind === "gift") {
      if (passing && Math.abs(it.x - w.x) < 24) {
        w.bonus += GIFT_BONUS;
        w.cheer = 40;
        return false;
      }
    } else if (passing && Math.abs(it.x - w.x) < HIT_X) {
      w.over = true;
    }
    return it.y > -40;
  });
}
