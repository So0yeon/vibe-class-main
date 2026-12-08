"use client";

import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import { GAME_H, GAME_W } from "@/components/vibey/game-core";
import {
  GIFT_BONUS,
  SLED_Y,
  newSledWorld,
  sledScore,
  stepSled,
  type Thing,
} from "@/components/vibey/sled-world";
import { useCanvasGame, useVibeyImage } from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

/** (x, y)는 바닥에 닿는 자리 */
function drawThing(ctx: CanvasRenderingContext2D, { x, y, kind }: Thing) {
  if (kind === "gift") {
    ctx.fillStyle = "#d6a24a";
    ctx.fillRect(x - 9, y - 14, 18, 18);
    ctx.fillStyle = "#b9415a";
    ctx.fillRect(x - 2, y - 14, 4, 18);
    ctx.fillRect(x - 9, y - 7, 18, 4);
    return;
  }
  ctx.fillStyle = "rgba(60,80,95,0.25)";
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "rock") {
    ctx.fillStyle = "#5c6670";
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 5);
    ctx.lineTo(x - 9, y - 9);
    ctx.lineTo(x + 3, y - 13);
    ctx.lineTo(x + 13, y - 2);
    ctx.lineTo(x + 14, y + 5);
    ctx.fill();
    return;
  }
  ctx.fillStyle = "#6b4f33";
  ctx.fillRect(x - 2.5, y - 4, 5, 9);
  ctx.fillStyle = "#2f6349";
  for (const [top, half] of [
    [-22, 15],
    [-34, 11],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + top);
    ctx.lineTo(x - half, y + top + 20);
    ctx.lineTo(x + half, y + top + 20);
    ctx.fill();
  }
}

/** 나무와 바위를 피해 눈 덮인 비탈을 내려가는 게임 */
export function SledGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [meters, setMeters] = useState(0);
  const best = bestScoreStore.useValue().sled;
  const world = useRef(newSledWorld());
  const happy = useVibeyImage({ mood: "happy", stage: 2 });
  const ouch = useVibeyImage({ mood: "surprised", stage: 2 });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && !w.over) {
      stepSled(w, dt, input);
      setMeters(sledScore(w));
      if (w.over) {
        setPhase("over");
        finishGame("sled", sledScore(w));
      }
    }

    ctx.fillStyle = "#dfe6ea";
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    // 흘러가는 눈결
    ctx.fillStyle = "#cbd6dc";
    for (let i = 0; i < 16; i++) {
      const y = GAME_H + 20 - ((w.dist + i * 67) % (GAME_H + 40));
      ctx.fillRect((i * 89) % GAME_W, y, 12, 2);
    }
    // 썰매 자국
    ctx.fillRect(w.x - 11, 0, 3, SLED_Y - 4);
    ctx.fillRect(w.x + 8, 0, 3, SLED_Y - 4);

    // 먼 것부터 그려서 앞뒤가 자연스럽게 겹친다
    const things = [...w.things].sort((a, b) => a.y - b.y);
    for (const t of things) if (t.y < SLED_Y) drawThing(ctx, t);

    ctx.save();
    ctx.translate(w.x, SLED_Y);
    ctx.rotate(-w.lean * 0.3);
    ctx.fillStyle = "#8c5a34";
    ctx.beginPath();
    ctx.roundRect(-16, -3, 32, 9, 4);
    ctx.fill();
    ctx.fillStyle = "#b9415a";
    ctx.fillRect(-18, 6, 36, 3);
    const img = w.over ? ouch.current : happy.current;
    if (img?.complete) ctx.drawImage(img, -21, -38, 42, 42);
    ctx.restore();

    for (const t of things) if (t.y >= SLED_Y) drawThing(ctx, t);

    if (w.cheer > 0) {
      ctx.globalAlpha = Math.min(1, w.cheer / 20);
      ctx.font = "700 14px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = "#a03048";
      ctx.fillText(`+${GIFT_BONUS}m`, w.x, SLED_Y - 44);
      ctx.globalAlpha = 1;
    }
  });

  const start = () => {
    world.current = newSledWorld();
    setMeters(0);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="sled"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="바이비 썰매"
      howTo={`나무와 바위를 피해 내려가요. 선물을 주우면 +${GIFT_BONUS}m!`}
      score={meters}
      best={best}
      unit="m"
    />
  );
}
