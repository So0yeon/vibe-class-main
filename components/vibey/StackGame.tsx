"use client";

import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import { GAME_H, GAME_W } from "@/components/vibey/game-core";
import {
  GIFT_H,
  newStackWorld,
  stackScore,
  stepStack,
} from "@/components/vibey/stack-world";
import {
  drawBackdrop,
  useCanvasGame,
  useVibeyImage,
} from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

const COLORS = [
  ["#b9415a", "#ead5a8"],
  ["#4f8768", "#f1ece1"],
  ["#d6b47a", "#b9415a"],
  ["#8f74cf", "#ead5a8"],
];
const VIBEY = 46;

function drawGift(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  floor: number,
) {
  const [box, ribbon] = COLORS[floor % COLORS.length];
  ctx.fillStyle = box;
  ctx.fillRect(x, y, w, GIFT_H);
  ctx.fillStyle = ribbon;
  const r = Math.min(8, w * 0.25);
  ctx.fillRect(x + w / 2 - r / 2, y, r, GIFT_H);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(x, y, w, 3);
}

/** 좌우로 움직이는 선물을 타이밍 맞춰 쌓는 게임. 어긋난 만큼 잘려 나간다 */
export function StackGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [floors, setFloors] = useState(0);
  const best = bestScoreStore.useValue().stack;
  const world = useRef(newStackWorld());
  const happy = useVibeyImage({ mood: "happy", stage: 2 });
  const ouch = useVibeyImage({ mood: "surprised", stage: 2 });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && !w.over) {
      stepStack(w, dt, input.press);
      setFloors(stackScore(w));
      if (w.over) {
        setPhase("over");
        finishGame("stack", stackScore(w));
      }
    }

    drawBackdrop(ctx, w.t);
    // 처음 몇 층은 바닥이 보이고, 그 뒤로는 화면이 따라 올라간다
    const yOf = (floor: number) =>
      GAME_H - 50 - (floor - Math.max(0, w.camera - 5)) * GIFT_H;

    ctx.fillStyle = "#e9e4d8";
    ctx.fillRect(0, yOf(0) + GIFT_H, GAME_W, GAME_H);

    for (const g of w.gifts.slice(-16))
      drawGift(ctx, g.x, yOf(g.floor), g.w, g.floor);
    for (const s of w.scraps)
      drawGift(ctx, s.x, yOf(s.floor) + s.y, s.w, s.floor);

    const m = w.moving;
    if (!w.over) drawGift(ctx, m.x, yOf(m.floor), m.w, m.floor);
    const img = w.over ? ouch.current : happy.current;
    if (img?.complete) {
      const bob = Math.sin(w.t / 6) * 1.2;
      ctx.drawImage(
        img,
        m.x + m.w / 2 - VIBEY / 2,
        yOf(m.floor) - VIBEY + 4 + bob,
        VIBEY,
        VIBEY,
      );
    }

    if (w.cheer > 0) {
      ctx.globalAlpha = Math.min(1, w.cheer / 20);
      ctx.font = "600 14px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ead5a8";
      ctx.fillText(
        w.perfects > 1 ? `딱 맞아요! x${w.perfects}` : "딱 맞아요!",
        GAME_W / 2,
        70,
      );
      ctx.globalAlpha = 1;
    }
  });

  const start = () => {
    world.current = newStackWorld();
    setFloors(0);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="stack"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="선물 쌓기"
      howTo="타이밍 맞춰 눌러 선물을 쌓아요. 어긋난 만큼 잘려요!"
      controls="클릭·터치 또는 스페이스"
      score={floors}
      best={best}
      unit="층"
    />
  );
}
