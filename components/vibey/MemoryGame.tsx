"use client";

import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import { GAME_W } from "@/components/vibey/game-core";
import {
  PADS,
  PAD_R,
  THINK,
  newMemoryWorld,
  stepMemory,
  type MemoryEnd,
} from "@/components/vibey/memory-world";
import {
  drawBackdrop,
  useCanvasGame,
  useVibeyImage,
} from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

const COLORS = ["#f08a9b", "#f2c66d", "#8fd3a0", "#7fc4ea", "#d9a6f2"];
const VIBEY = 150;
const VIBEY_Y = 48;

const END_NOTES: Record<MemoryEnd, string> = {
  wrong: "순서가 달랐어요",
  late: "시간이 다 됐어요",
};

/** 바이비 다리가 빛나는 순서를 외워 따라 누르는 게임. 매번 한 칸씩 길어진다 */
export function MemoryGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [round, setRound] = useState(0);
  const [end, setEnd] = useState<MemoryEnd>("wrong");
  const best = bestScoreStore.useValue().memory;
  const world = useRef(newMemoryWorld());
  const calm = useVibeyImage({ mood: "normal", stage: 2 });
  const happy = useVibeyImage({ mood: "happy", stage: 2 });
  const ouch = useVibeyImage({ mood: "surprised", stage: 2 });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && !w.end) {
      stepMemory(w, dt, input);
      setRound(w.round);
      if (w.end) {
        setEnd(w.end);
        setPhase("over");
        finishGame("memory", w.round);
      }
    }

    drawBackdrop(ctx, w.t);
    ctx.textAlign = "center";

    PADS.forEach((p, i) => {
      const on = w.lit === i && w.glow > 0;
      // 몸통에서 뻗어 나온 다리
      ctx.strokeStyle = on ? COLORS[i] : "#9475DB";
      ctx.lineWidth = 15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(GAME_W / 2 + (i - 2) * 18, 140);
      ctx.quadraticCurveTo(GAME_W / 2 + (i - 2) * 40, 190, p.x, p.y);
      ctx.stroke();

      if (on) {
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = COLORS[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, PAD_R + 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, PAD_R, 0, Math.PI * 2);
      ctx.fillStyle = on ? COLORS[i] : "#2a2140";
      ctx.fill();
      ctx.strokeStyle = COLORS[i];
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = on ? "#1B1426" : COLORS[i];
      ctx.font = "700 16px system-ui";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), p.x, p.y + 1);
      ctx.textBaseline = "alphabetic";
    });

    // 원래 그림의 다리는 가리고 머리와 장식만 그린다
    const img = (w.end ? ouch : w.mode === "input" ? happy : calm).current;
    if (img?.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, GAME_W, VIBEY_Y + VIBEY * 0.72);
      ctx.clip();
      ctx.drawImage(img, (GAME_W - VIBEY) / 2, VIBEY_Y, VIBEY, VIBEY);
      ctx.restore();
    }

    const resting = w.mode === "show" && w.at === 0 && w.round > 0;
    ctx.font = "600 14px system-ui";
    ctx.fillStyle = "#ead5a8";
    ctx.fillText(
      resting ? "맞았어요!" : w.mode === "show" ? "잘 보세요…" : "따라 눌러요!",
      GAME_W / 2,
      30,
    );
    if (w.mode === "input") {
      // 남은 생각 시간
      const left = Math.max(0, 1 - w.timer / THINK);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(60, 338, 120, 4);
      ctx.fillStyle = left < 0.35 ? "#d9627c" : "#d6b47a";
      ctx.fillRect(60, 338, 120 * left, 4);
    }
  });

  const start = () => {
    world.current = newMemoryWorld();
    setRound(0);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="memory"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="먹물 기억력"
      howTo="다리가 빛나는 순서를 외워서 그대로 눌러요. 매번 한 칸씩 길어져요!"
      controls="클릭·터치 또는 숫자 1~5"
      score={round}
      best={best}
      unit="단계"
      overNote={END_NOTES[end]}
    />
  );
}
