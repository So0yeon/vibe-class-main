"use client";

import { Heart } from "lucide-react";
import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import {
  LIVES,
  PLAYER_Y,
  comboMultiplier,
  newCatchWorld,
  stepCatch,
  type Item,
} from "@/components/vibey/catch-world";
import { GAME_H, GAME_W } from "@/components/vibey/game-core";
import {
  drawBackdrop,
  useCanvasGame,
  useVibeyImage,
} from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

function drawItem(ctx: CanvasRenderingContext2D, it: Item) {
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.spin);
  if (it.kind === "snow") {
    ctx.strokeStyle = "#f4f0e6";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    }
  } else if (it.kind === "gift") {
    ctx.fillStyle = "#d6b47a";
    ctx.fillRect(-8, -8, 16, 16);
    ctx.fillStyle = "#b9415a";
    ctx.fillRect(-2, -8, 4, 16);
    ctx.fillRect(-8, -2, 16, 4);
  } else {
    ctx.fillStyle = "#2b2f2d";
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(-3, -8);
    ctx.lineTo(6, -6);
    ctx.lineTo(8, 3);
    ctx.lineTo(2, 8);
    ctx.lineTo(-7, 5);
    ctx.closePath();
    ctx.fill();
    // 어두운 배경에 묻히지 않도록
    ctx.strokeStyle = "#d9627c";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(-3, -4, 3, 2);
  }
  ctx.restore();
}

/** 눈송이(+1)와 선물(+5)을 받는 게임. 눈송이를 놓치거나 석탄에 맞으면 하트를 잃는다 */
export function CatchGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [multiplier, setMultiplier] = useState(1);
  const best = bestScoreStore.useValue().catch;
  const world = useRef(newCatchWorld());
  const happy = useVibeyImage({ mood: "happy", stage: 2 });
  const ouch = useVibeyImage({ mood: "surprised", stage: 2 });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && w.lives > 0) {
      stepCatch(w, dt, input);
      setScore(w.score);
      setLives(w.lives);
      setMultiplier(comboMultiplier(w.combo));
      if (w.lives <= 0) {
        setPhase("over");
        finishGame("catch", w.score);
      }
    }

    drawBackdrop(ctx, w.t);
    // 쌓인 눈 언덕
    ctx.fillStyle = "#e9e4d8";
    ctx.beginPath();
    ctx.moveTo(0, GAME_H);
    ctx.lineTo(0, 344);
    ctx.quadraticCurveTo(GAME_W * 0.3, 332, GAME_W * 0.6, 342);
    ctx.quadraticCurveTo(GAME_W * 0.85, 350, GAME_W, 338);
    ctx.lineTo(GAME_W, GAME_H);
    ctx.fill();

    w.items.forEach((it) => drawItem(ctx, it));

    const img = w.hurt > 0 ? ouch.current : happy.current;
    if (img?.complete) {
      const bob = Math.sin(w.t / 6) * 1.5;
      if (w.hurt > 0 && Math.floor(w.hurt / 4) % 2 === 0) ctx.globalAlpha = 0.5;
      ctx.drawImage(img, w.x - 26, PLAYER_Y + bob, 52, 52);
      ctx.globalAlpha = 1;
    }

    ctx.font = "600 13px system-ui";
    ctx.textAlign = "center";
    for (const p of w.pops) {
      ctx.globalAlpha = Math.min(1, p.life / 20);
      ctx.fillStyle = p.bad ? "#f3c3cd" : "#ead5a8";
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  });

  const start = () => {
    world.current = newCatchWorld();
    setScore(0);
    setLives(LIVES);
    setMultiplier(1);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="catch"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="눈송이 받기"
      howTo="눈송이를 놓치거나 석탄에 맞으면 하트가 깎여요. 연속으로 받으면 점수 2배, 3배!"
      score={score}
      best={best}
      hud={
        <span
          className="flex items-center gap-0.5"
          aria-label={`남은 목숨 ${lives}`}
        >
          {multiplier > 1 && (
            <span className="mr-1.5 text-gold-soft">x{multiplier}</span>
          )}
          {Array.from({ length: LIVES }, (_, i) => (
            <Heart
              key={i}
              className={`h-3.5 w-3.5 ${i < lives ? "text-garnet" : "text-fog/40"}`}
              fill="currentColor"
              strokeWidth={0}
            />
          ))}
        </span>
      }
    />
  );
}
