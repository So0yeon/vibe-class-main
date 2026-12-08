"use client";

import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import { GAME_H, GAME_W } from "@/components/vibey/game-core";
import {
  SIZE,
  newJumpWorld,
  stepJump,
  type Cloud,
  type JumpEnd,
  type Platform,
} from "@/components/vibey/jump-world";
import {
  drawBackdrop,
  useCanvasGame,
  useVibeyImage,
} from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

const END_NOTES: Record<JumpEnd, string> = {
  fall: "아래로 떨어졌어요",
  cloud: "먹구름에 부딪혔어요",
  storm: "눈보라에 따라잡혔어요",
};

function drawPlatform(ctx: CanvasRenderingContext2D, p: Platform) {
  if (p.ice) {
    // 금이 간 얼음 가지
    ctx.fillStyle = "#8fc6dd";
    ctx.beginPath();
    ctx.roundRect(p.x - 1, p.y - 3, p.w + 2, 8, 3);
    ctx.fill();
    ctx.strokeStyle = "#2f6178";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const at of [0.3, 0.65]) {
      const x = p.x + p.w * at;
      ctx.moveTo(x, p.y - 3);
      ctx.lineTo(x + 3, p.y);
      ctx.lineTo(x - 1, p.y + 5);
    }
    ctx.stroke();
    return;
  }
  // 나뭇가지 + 위에 쌓인 눈
  ctx.fillStyle = "#6b4f33";
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = p.vx ? "#ead5a8" : "#f1ece1";
  ctx.beginPath();
  ctx.roundRect(p.x - 2, p.y - 3, p.w + 4, 6, 3);
  ctx.fill();
}

function drawCloud(ctx: CanvasRenderingContext2D, c: Cloud) {
  // 어두운 배경에서도 위험해 보이도록 붉은 테두리 + 번개
  ctx.beginPath();
  ctx.arc(c.x - 9, c.y, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(c.x - 1, c.y - 5, 9, Math.PI, Math.PI * 1.85);
  ctx.arc(c.x + 10, c.y, 8, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = "#59606e";
  ctx.fill();
  ctx.strokeStyle = "#d9627c";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.moveTo(c.x + 2, c.y - 3);
  ctx.lineTo(c.x - 5, c.y + 8);
  ctx.lineTo(c.x, c.y + 8);
  ctx.lineTo(c.x - 2, c.y + 16);
  ctx.lineTo(c.x + 6, c.y + 5);
  ctx.lineTo(c.x + 1, c.y + 5);
  ctx.closePath();
  ctx.fill();
}

function drawStorm(ctx: CanvasRenderingContext2D, top: number, t: number) {
  if (top > GAME_H + 10) return;
  for (const [offset, alpha] of [
    [0, 0.35],
    [10, 0.75],
  ]) {
    ctx.fillStyle = `rgba(226,234,240,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, GAME_H);
    for (let x = 0; x <= GAME_W; x += 8) {
      ctx.lineTo(x, top + offset + Math.sin(x / 18 + t / 9 + offset) * 5);
    }
    ctx.lineTo(GAME_W, GAME_H);
    ctx.fill();
  }
}

/** 눈보라에 쫓기며 나뭇가지를 밟고 올라가는 게임. 먹구름에 닿으면 끝 */
export function JumpGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [meters, setMeters] = useState(0);
  const [end, setEnd] = useState<JumpEnd>("fall");
  const best = bestScoreStore.useValue().jump;
  const world = useRef(newJumpWorld());
  const up = useVibeyImage({ mood: "happy", stage: 2 });
  const down = useVibeyImage({ mood: "surprised", stage: 2 });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && !w.end) {
      stepJump(w, dt, input);
      const m = Math.floor(w.height / 10);
      setMeters(m);
      if (w.end) {
        setEnd(w.end);
        setPhase("over");
        finishGame("jump", m);
      }
    }

    drawBackdrop(ctx, w.t + w.height / 4);
    w.platforms.forEach((p) => drawPlatform(ctx, p));
    w.clouds.forEach((c) => drawCloud(ctx, c));

    const img = w.vy < 0 ? up.current : down.current;
    if (img?.complete) {
      const squash = w.vy < -5 ? 1.08 : 1;
      ctx.drawImage(
        img,
        w.x - SIZE / 2 / squash,
        w.y - (SIZE / 2) * squash,
        SIZE / squash,
        SIZE * squash,
      );
    }
    drawStorm(ctx, w.storm, w.t);
  });

  const start = () => {
    world.current = newJumpWorld();
    setMeters(0);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="jump"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="바이비 점프"
      howTo="눈보라가 쫓아와요! 먹구름은 피하고, 얼음 가지는 한 번 밟으면 부서져요."
      score={meters}
      best={best}
      unit="m"
      overNote={END_NOTES[end]}
    />
  );
}
