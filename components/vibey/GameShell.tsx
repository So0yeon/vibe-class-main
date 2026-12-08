"use client";

import { Play, RotateCcw, Snowflake, Trophy } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { MyVibey } from "@/components/vibey/MyVibey";
import { RankingBoard, RankingSubmit } from "@/components/vibey/RankingViews";
import { GAME_H, GAME_W } from "@/components/vibey/game-core";
import type { RankedGame, SubmitResult } from "@/lib/ranking";
import { coinsFor } from "@/lib/vibey";

/** 게임이 끝나는 순간 연타하던 손가락이 버튼을 누르지 않게 잠깐 막는다 */
const MISTAP_MS = 500;

type Props = {
  game: RankedGame;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  phase: "ready" | "playing" | "over";
  onStart: () => void;
  title: string;
  howTo: string;
  /** 조작법 한 줄 */
  controls?: string;
  score: number;
  best: number;
  unit?: string;
  hud?: ReactNode;
  /** 게임오버 화면에 보여줄 한 줄 (왜 끝났는지) */
  overNote?: string;
};

/** 미니게임 공통 틀: 점수 표시줄 + 캔버스 + 시작/게임오버/랭킹 화면 */
export function GameShell({
  game,
  canvasRef,
  phase,
  onStart,
  title,
  howTo,
  controls = "마우스·터치 또는 ← →",
  score,
  best,
  unit = "점",
  hud,
  overNote,
}: Props) {
  const [board, setBoard] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const overAt = useRef(0);

  useEffect(() => {
    if (phase === "over") overAt.current = performance.now();
  }, [phase]);

  const guardMistap = (e: MouseEvent) => {
    if (phase === "over" && performance.now() - overAt.current < MISTAP_MS)
      e.stopPropagation();
  };

  const start = () => {
    setResult(null);
    onStart();
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between px-1 font-mono text-[11px] text-mist">
        <span>
          <span className="text-ivory tabular-nums">
            {score.toLocaleString("ko-KR")}
          </span>
          {unit}
          <span className="ml-2 text-fog">
            최고 {best.toLocaleString("ko-KR")}
          </span>
        </span>
        {hud}
      </div>

      <div className="@container relative overflow-hidden rounded-2xl border border-line">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label={`${title} 게임 화면. 조작: ${controls}`}
          className="block w-full touch-none outline-none"
          style={{ aspectRatio: `${GAME_W} / ${GAME_H}` }}
        />

        {phase !== "playing" && (
          <div
            onClickCapture={guardMistap}
            className="overlay-in absolute inset-0 flex overflow-y-auto bg-ink/75 px-3 py-1 text-center [scrollbar-width:none] backdrop-blur-[2px]"
          >
            <div className="m-auto flex w-full flex-col items-center">
              {board ? (
                <RankingBoard
                  game={game}
                  result={result}
                  onClose={() => setBoard(false)}
                />
              ) : (
                <>
                  {/* 좁은 날개에서는 버튼 자리를 위해 게임오버 때 바이비를 숨긴다 */}
                  <MyVibey
                    mood={phase === "over" ? "surprised" : "happy"}
                    stage={2}
                    className={`h-16 w-16 animate-[fade-up_0.6s_ease-out] ${
                      phase === "over" ? "hidden @[200px]:block" : ""
                    }`}
                  />
                  {phase === "over" ? (
                    <>
                      {overNote && (
                        <p className="mt-1 text-[11px] text-mist">{overNote}</p>
                      )}
                      <p className="mt-1 font-display text-2xl italic leading-tight text-ivory">
                        {score.toLocaleString("ko-KR")}
                        {unit}!
                      </p>
                      <p className="hidden text-[11px] text-mist @[200px]:block">
                        {score > 0 && score >= best
                          ? "최고 기록이에요 ✦"
                          : `최고 기록 ${best.toLocaleString("ko-KR")}${unit}`}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gold-soft">
                        <Snowflake className="h-3 w-3" aria-hidden />
                        눈송이 +{coinsFor(game, score)}
                      </p>
                      {score > 0 && !result && (
                        <RankingSubmit
                          game={game}
                          score={score}
                          onDone={(r) => {
                            setResult(r);
                            setBoard(true);
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <p className="mt-2 font-cute text-xl text-ivory">
                        {title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-mist">
                        {howTo}
                      </p>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={start}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-ink transition hover:bg-gold-soft"
                  >
                    {phase === "over" ? (
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <Play
                        className="h-3.5 w-3.5"
                        fill="currentColor"
                        aria-hidden
                      />
                    )}
                    {phase === "over" ? "다시 하기" : "시작"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoard(true)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-mist transition hover:text-ivory"
                  >
                    <Trophy className="h-3 w-3" aria-hidden />
                    이번 주 랭킹
                  </button>
                  {phase === "ready" && (
                    <p className="mt-2 text-[10px] text-fog">{controls}</p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
