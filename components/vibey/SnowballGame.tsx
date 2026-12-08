"use client";

import { useRef, useState } from "react";
import { GameShell } from "@/components/vibey/GameShell";
import {
  HOLES,
  ROUND,
  newSnowballWorld,
  stepSnowball,
} from "@/components/vibey/snowball-world";
import {
  drawBackdrop,
  useCanvasGame,
  useVibeyImage,
} from "@/components/vibey/useCanvasGame";
import { bestScoreStore, finishGame } from "@/lib/vibey";

const TEACHER = { hat: "grad", face: "glasses", neck: "bowtie" };

/** (0, 0)은 눈사람의 발밑 */
function drawSnowman(ctx: CanvasRenderingContext2D, gold: boolean) {
  ctx.fillStyle = gold ? "#f0c75e" : "#f4f0e6";
  ctx.beginPath();
  ctx.arc(0, -10, 18, 0, Math.PI * 2);
  ctx.arc(0, -36, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1B1426";
  ctx.beginPath();
  ctx.arc(-5, -39, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -39, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8854a";
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.lineTo(10, -34);
  ctx.lineTo(0, -32);
  ctx.fill();
  ctx.fillStyle = gold ? "#f4f0e6" : "#b9415a";
  ctx.fillRect(-12, -27, 24, 5);
}

/** 30초 동안 튀어나오는 눈사람만 맞히는 두더지 잡기. 바이비 선생님은 감점 */
export function SnowballGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(ROUND / 60);
  const best = bestScoreStore.useValue().snowball;
  const world = useRef(newSnowballWorld());
  const teacher = useVibeyImage({ mood: "normal", stage: 1, outfit: TEACHER });

  const canvasRef = useCanvasGame(phase === "playing", (ctx, dt, input) => {
    const w = world.current;

    if (dt > 0 && !w.over) {
      stepSnowball(w, dt, input);
      setScore(w.score);
      setSeconds(Math.max(0, Math.ceil((ROUND - w.t) / 60)));
      if (w.over) {
        setPhase("over");
        finishGame("snowball", w.score);
      }
    }

    drawBackdrop(ctx, w.t);
    ctx.textAlign = "center";
    if (w.combo >= 10) {
      ctx.font = "600 14px system-ui";
      ctx.fillStyle = "#ead5a8";
      ctx.fillText(`${w.combo}콤보! 점수 2배`, 120, 32);
    }

    HOLES.forEach((h, i) => {
      ctx.fillStyle = "#070d0b";
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      const pop = w.pops.find((p) => p.hole === i);
      if (pop) {
        // 구멍에서 쏙 올라왔다가 내려간다
        const rise = Math.min(1, pop.age / 7, (pop.stay - pop.age) / 7);
        ctx.save();
        ctx.beginPath();
        ctx.rect(h.x - 36, h.y - 76, 72, 78);
        ctx.clip();
        ctx.translate(h.x, h.y + (1 - rise) * 56);
        if (pop.kind === "teacher") {
          if (teacher.current?.complete)
            ctx.drawImage(teacher.current, -29, -58, 58, 58);
        } else {
          drawSnowman(ctx, pop.kind === "gold");
        }
        ctx.restore();
      }

      // 구멍 앞쪽에 쌓인 눈
      ctx.fillStyle = "#e9e4d8";
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 7, 33, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    for (const s of w.splashes) {
      ctx.globalAlpha = Math.min(1, s.life / 16);
      ctx.fillStyle = "#f4f0e6";
      const spread = 24 - s.life * 0.5;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(
          s.x + Math.cos(a) * spread,
          s.y + Math.sin(a) * spread,
          3,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.font = "700 16px system-ui";
      ctx.fillStyle = s.bad ? "#f3a0b0" : "#ffd76a";
      ctx.fillText(s.text, s.x, s.y + 5);
    }
    ctx.globalAlpha = 1;
  });

  const start = () => {
    world.current = newSnowballWorld();
    setScore(0);
    setSeconds(ROUND / 60);
    setPhase("playing");
    canvasRef.current?.focus();
  };

  return (
    <GameShell
      game="snowball"
      canvasRef={canvasRef}
      phase={phase}
      onStart={start}
      title="눈싸움"
      howTo="30초 동안 눈사람을 맞혀요. 황금 눈사람 +3, 바이비 선생님은 -5!"
      controls="클릭·터치 또는 숫자 1~9"
      score={score}
      best={best}
      hud={<span className="text-ivory tabular-nums">{seconds}초</span>}
    />
  );
}
