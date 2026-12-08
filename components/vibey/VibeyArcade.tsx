"use client";

import {
  ArrowUp,
  Brain,
  ChevronLeft,
  Gift,
  Heart,
  Lightbulb,
  Snowflake,
  Target,
  TreePine,
  type LucideIcon,
} from "lucide-react";
import { CatchGame } from "@/components/vibey/CatchGame";
import { JumpGame } from "@/components/vibey/JumpGame";
import { MemoryGame } from "@/components/vibey/MemoryGame";
import { MyVibey } from "@/components/vibey/MyVibey";
import { PetVibey } from "@/components/vibey/PetVibey";
import { QuizGame } from "@/components/vibey/QuizGame";
import { SledGame } from "@/components/vibey/SledGame";
import { SnowballGame } from "@/components/vibey/SnowballGame";
import { StackGame } from "@/components/vibey/StackGame";
import { quizStore } from "@/lib/daily-quiz";
import { RANKED_GAMES, type RankedGame } from "@/lib/ranking";
import { kstDateKey } from "@/lib/season";
import { useKstToday } from "@/lib/use-today";
import {
  bestScoreStore,
  petStore,
  petXp,
  stageOf,
  wardrobeStore,
  type VibeyMood,
} from "@/lib/vibey";

export type ArcadeGame = "pet" | "quiz" | RankedGame;

export const ARCADE_GAMES: ArcadeGame[] = [
  "pet",
  "quiz",
  "stack",
  "memory",
  "snowball",
  "sled",
  "catch",
  "jump",
];

const GAMES: Record<
  ArcadeGame,
  { name: string; icon: LucideIcon; mood: VibeyMood }
> = {
  pet: { name: "바이비 키우기", icon: Heart, mood: "happy" },
  quiz: { name: "초성 퀴즈", icon: Lightbulb, mood: "normal" },
  catch: { name: "눈송이 받기", icon: Snowflake, mood: "normal" },
  jump: { name: "바이비 점프", icon: ArrowUp, mood: "surprised" },
  stack: { name: "선물 쌓기", icon: Gift, mood: "happy" },
  memory: { name: "먹물 기억력", icon: Brain, mood: "normal" },
  snowball: { name: "눈싸움", icon: Target, mood: "surprised" },
  sled: { name: "바이비 썰매", icon: TreePine, mood: "happy" },
};

/** 이름 아래 붙는 작은 기록 (키우기는 성장 단계, 퀴즈는 오늘 상태, 게임은 최고 점수) */
function useRecord(): (game: ArcadeGame) => string {
  const pet = petStore.useValue();
  const best = bestScoreStore.useValue();
  const quiz = quizStore.useValue();
  const today = useKstToday(kstDateKey());
  return (game) => {
    if (game === "pet") return stageOf(petXp(pet)).name;
    if (game === "quiz")
      return quiz.lastSolved === today ? "오늘 완료 ✓" : "하루 한 문제";
    return best[game] > 0
      ? `최고 ${best[game]}${RANKED_GAMES[game].unit}`
      : "도전!";
  };
}

/** 고를 수 있는 미니게임 목록 */
export function ArcadeMenu({
  games,
  onPick,
}: {
  games: ArcadeGame[];
  onPick: (game: ArcadeGame) => void;
}) {
  const record = useRecord();
  const { coins } = wardrobeStore.useValue();

  return (
    <>
      <p className="mb-2 flex items-center justify-center gap-1 text-[11px] text-mist">
        <Snowflake className="h-3 w-3 text-gold-soft" aria-hidden />
        모은 눈송이
        <span className="font-mono text-ivory">
          {coins.toLocaleString("ko-KR")}
        </span>
      </p>
      <ul className="grid grid-cols-2 gap-1.5">
        {games.map((game, i) => {
          const { name, icon: Icon, mood } = GAMES[game];
          return (
            <li
              key={game}
              className="fade-up"
              style={{ animationDelay: `${0.08 + i * 0.04}s` }}
            >
              <button
                type="button"
                onClick={() => onPick(game)}
                className="group h-full w-full rounded-2xl border border-line bg-ink/50 px-1 py-2 text-center transition hover:border-gold/50 hover:bg-ink-3"
              >
                <span className="relative mx-auto block w-fit">
                  <MyVibey
                    mood={mood}
                    stage={2}
                    className="h-11 w-11 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                  />
                  <span className="absolute -bottom-0.5 -right-2.5 grid h-5 w-5 place-items-center rounded-full border border-line-strong bg-ink-2 text-gold-soft">
                    <Icon className="h-3 w-3" aria-hidden />
                  </span>
                </span>
                <span className="mt-1 block font-cute text-[14px] leading-tight text-ivory">
                  {name}
                </span>
                <span className="mt-0.5 block text-[10px] text-mist">
                  {record(game)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** 목록에서 고른 게임을 실행한다. 언마운트되면 게임 루프도 멈춘다 */
export function ArcadeStage({
  game,
  onBack,
}: {
  game: ArcadeGame;
  onBack: () => void;
}) {
  return (
    <div className="fade-up">
      <button
        type="button"
        onClick={onBack}
        className="mb-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-mist transition hover:bg-white/5 hover:text-ivory"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
        게임 목록
      </button>
      {game === "pet" && <PetVibey />}
      {game === "quiz" && <QuizGame />}
      {game === "catch" && <CatchGame />}
      {game === "jump" && <JumpGame />}
      {game === "stack" && <StackGame />}
      {game === "memory" && <MemoryGame />}
      {game === "snowball" && <SnowballGame />}
      {game === "sled" && <SledGame />}
    </div>
  );
}

export function gameName(game: ArcadeGame) {
  return GAMES[game].name;
}
