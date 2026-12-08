import {
  GAME_H,
  GAME_W,
  steer,
  type GameInput,
} from "@/components/vibey/game-core";

/** 바이비 점프의 규칙과 난이도. 시간 단위는 60fps 기준 프레임, 높이 10 = 1m */

export type Platform = {
  x: number;
  y: number;
  w: number;
  vx: number;
  /** 한 번 밟으면 부서지는 얼음 가지 */
  ice: boolean;
};
export type Cloud = { x: number; y: number };
export type JumpEnd = "fall" | "cloud" | "storm";

export const SIZE = 44;
const GRAVITY = 0.22;
const BOUNCE = -7.3; // 약 121까지 뛴다
/** 발밑 가지에서 머리가 닿는 높이 */
const JUMP_REACH = 165;
const CAMERA_LINE = 150;
const MAX_GAP = 92;
/** 다음 가지는 키보드로도 닿는 거리 안에 둔다 */
const MAX_SIDE = 120;
const CLOUD_FROM = 500;
const ICE_FROM = 1000;
const STORM_MAX_LAG = GAME_H + 70;

/** 눈보라가 쫓아오는 속도. 계속 빨라져서 언젠가는 따라잡힌다 */
const stormSpeed = (t: number) => (t < 180 ? 0 : 0.3 + (t / 60) * 0.012);

function nextPlatform(below: Platform, y: number, height: number): Platform {
  const w = Math.max(34, 54 - height / 200);
  const r = Math.random();
  const ice = height > ICE_FROM && r < Math.min(0.45, 0.15 + height / 12000);
  // 얼음 가지 다음은 기다릴 수 없으니 움직이는 가지를 두지 않는다
  const moving = !ice && !below.ice && height > 400 && r > 0.6;
  const center = below.x + below.w / 2;
  const min = Math.max(w / 2, center - MAX_SIDE);
  const max = Math.min(GAME_W - w / 2, center + MAX_SIDE);
  const speed = 0.6 + Math.random() * Math.min(1.2, 0.4 + height / 5000);
  return {
    x: min + Math.random() * (max - min) - w / 2,
    y,
    w,
    vx: moving ? (Math.random() < 0.5 ? -speed : speed) : 0,
    ice,
  };
}

/**
 * 맨 위 두 가지 사이에 먹구름을 놓는다.
 * 바로 아래가 움직이는 가지면 구름 밑으로 실려 갈 수 있어 놓지 않는다.
 * 가지를 밟으면 바로 튀어 오르므로, 한 번에 닿는 가지들의 머리 위는 비워둔다.
 */
function makeCloud(platforms: Platform[]): Cloud | null {
  const [a, b] = platforms.slice(-2);
  if (a.vx) return null;
  const y = (a.y + b.y) / 2;
  const near = platforms.filter((p) => p.y < y + JUMP_REACH);
  for (let i = 0; i < 10; i++) {
    const x = 20 + Math.random() * (GAME_W - 40);
    if (near.some((p) => Math.abs(p.x + p.w / 2 - x) < p.w / 2 + 34)) continue;
    return { x, y };
  }
  return null;
}

export function newJumpWorld() {
  const platforms: Platform[] = [
    { x: GAME_W / 2 - 30, y: GAME_H - 30, w: 60, vx: 0, ice: false },
  ];
  for (let y = GAME_H - 76; y > -20; y -= 46)
    platforms.push(nextPlatform(platforms[platforms.length - 1], y, 0));
  return {
    x: GAME_W / 2,
    y: GAME_H - 30 - SIZE / 2,
    vy: BOUNCE,
    t: 0,
    height: 0,
    /** 아래에서 위 순서 */
    platforms,
    clouds: [] as Cloud[],
    /** 눈보라 윗면의 화면 y */
    storm: STORM_MAX_LAG,
    end: null as JumpEnd | null,
  };
}
export type JumpWorld = ReturnType<typeof newJumpWorld>;

function scrollUp(w: JumpWorld, shift: number) {
  w.y += shift;
  w.height += shift;
  w.storm = Math.min(STORM_MAX_LAG, w.storm + shift);
  w.platforms.forEach((p) => (p.y += shift));
  w.clouds.forEach((c) => (c.y += shift));
  w.platforms = w.platforms.filter((p) => p.y < GAME_H + 10);
  w.clouds = w.clouds.filter((c) => c.y < GAME_H + 20);

  const gap = Math.min(MAX_GAP, 46 + w.height / 80);
  const cloudSpacing = Math.max(170, 330 - w.height / 25);
  let top = w.platforms[w.platforms.length - 1];
  while (top.y > -10) {
    const next = nextPlatform(top, top.y - gap, w.height);
    w.platforms.push(next);
    const lastCloud = w.clouds[w.clouds.length - 1];
    if (
      w.height > CLOUD_FROM &&
      (!lastCloud || lastCloud.y - next.y > cloudSpacing)
    ) {
      const cloud = makeCloud(w.platforms);
      if (cloud) w.clouds.push(cloud);
    }
    top = next;
  }
}

export function stepJump(w: JumpWorld, dt: number, input: GameInput) {
  if (w.end) return;
  w.t += dt;
  w.x = Math.max(
    SIZE / 2 - 6,
    Math.min(GAME_W - SIZE / 2 + 6, steer(w.x, input, dt, 3.8)),
  );

  const prevBottom = w.y + SIZE / 2;
  w.vy += GRAVITY * dt;
  w.y += w.vy * dt;
  const bottom = w.y + SIZE / 2;

  let broken: Platform | null = null;
  for (const p of w.platforms) {
    if (p.vx) {
      p.x += p.vx * dt;
      if (p.x < 0) p.vx = Math.abs(p.vx);
      else if (p.x + p.w > GAME_W) p.vx = -Math.abs(p.vx);
    }
    const over = w.x > p.x - 8 && w.x < p.x + p.w + 8;
    if (w.vy > 0 && over && prevBottom <= p.y + 2 && bottom >= p.y - 3) {
      w.y = p.y - 3 - SIZE / 2;
      w.vy = BOUNCE;
      if (p.ice) broken = p;
    }
  }

  for (const c of w.clouds) {
    // 보이는 것보다 조금 너그러운 판정
    if (Math.abs(c.x - w.x) < 25 && Math.abs(c.y - w.y) < 21) w.end = "cloud";
  }

  w.storm -= stormSpeed(w.t) * dt;
  if (w.y < CAMERA_LINE) scrollUp(w, CAMERA_LINE - w.y);
  // 맨 위 가지는 다음 가지의 기준이라 화면을 민 뒤에 지운다
  if (broken) w.platforms = w.platforms.filter((p) => p !== broken);

  if (w.y - SIZE / 2 > GAME_H) w.end = "fall";
  else if (w.y + SIZE / 4 > w.storm) w.end = "storm";
}
