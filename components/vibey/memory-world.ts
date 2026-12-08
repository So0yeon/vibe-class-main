import { GAME_W, type GameInput } from "@/components/vibey/game-core";

/** 먹물 기억력의 규칙. 시간 단위는 60fps 기준 프레임 */

export const LEGS = 5;
/** 다리 끝 동그라미의 위치와 크기 */
export const PADS = Array.from({ length: LEGS }, (_, i) => ({
  x: GAME_W / 2 + (i - 2) * 46,
  y: 292 - Math.abs(i - 2) * 26,
}));
export const PAD_R = 22;
const DARK = 9;
/** 이만큼 아무것도 안 누르면 끝난다 */
export const THINK = 5 * 60;

export type MemoryEnd = "wrong" | "late";

export function newMemoryWorld() {
  return {
    t: 0,
    seq: [randomLeg([])],
    mode: "show" as "show" | "input",
    /** 보여주거나 입력할 차례 */
    at: 0,
    timer: -40,
    /** 지금 빛나는 다리와 남은 시간 */
    lit: -1,
    glow: 0,
    round: 0,
    end: null as MemoryEnd | null,
  };
}
export type MemoryWorld = ReturnType<typeof newMemoryWorld>;

/** 같은 다리가 세 번 이어지지 않게 고른다 */
function randomLeg(seq: number[]): number {
  const [a, b] = seq.slice(-2);
  let leg = Math.floor(Math.random() * LEGS);
  if (a === b && leg === a) leg = (leg + 1) % LEGS;
  return leg;
}

/** 순서가 길어질수록 빨리 보여준다 */
const litFrames = (length: number) => Math.max(13, 32 - length * 1.5);

function pressedLeg(input: GameInput): number {
  if (input.digit !== null) return input.digit <= LEGS ? input.digit - 1 : -1;
  const at = input.pressAt;
  if (!at) return -1;
  return PADS.findIndex((p) => Math.hypot(p.x - at.x, p.y - at.y) <= PAD_R + 4);
}

export function stepMemory(w: MemoryWorld, dt: number, input: GameInput) {
  if (w.end) return;
  w.t += dt;
  w.timer += dt;
  w.glow = Math.max(0, w.glow - dt);

  if (w.mode === "show") {
    if (w.timer < 0) return;
    if (w.at >= w.seq.length) {
      w.mode = "input";
      w.at = 0;
      w.timer = 0;
      return;
    }
    w.lit = w.seq[w.at];
    w.glow = litFrames(w.seq.length);
    w.at += 1;
    w.timer = -(w.glow + DARK);
    return;
  }

  const leg = pressedLeg(input);
  if (leg >= 0) {
    w.lit = leg;
    w.glow = 14;
    w.timer = 0;
    if (leg !== w.seq[w.at]) {
      w.end = "wrong";
      return;
    }
    w.at += 1;
    if (w.at === w.seq.length) {
      w.round += 1;
      w.seq.push(randomLeg(w.seq));
      w.mode = "show";
      w.at = 0;
      w.timer = -45;
    }
  } else if (w.timer > THINK) {
    w.end = "late";
  }
}
