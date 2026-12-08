"use client";

import { ChevronLeft, ChevronRight, Snowflake } from "lucide-react";
import { CatchGame } from "@/components/vibey/CatchGame";
import { JumpGame } from "@/components/vibey/JumpGame";
import { PetVibey } from "@/components/vibey/PetVibey";
import { MyVibey } from "@/components/vibey/MyVibey";
import { StackGame } from "@/components/vibey/StackGame";
import {
  bestScoreStore,
  petStore,
  petXp,
  stageOf,
  wardrobeStore,
  type VibeyLook,
} from "@/lib/vibey";
import type { RankedGame } from "@/lib/ranking";

export type ArcadeGame = "pet" | RankedGame;

export const ARCADE_GAMES: ArcadeGame[] = ["pet", "catch", "jump", "stack"];

const GAMES: Record<
  ArcadeGame,
  { name: string; desc: string; look: VibeyLook }
> = {
  pet: {
    name: "바이비 키우기",
    desc: "모은 눈송이로 예쁘게 꾸며요",
    look: { mood: "happy", stage: 1 },
  },
  catch: {
    name: "눈송이 받기",
    desc: "눈송이를 놓치면 하트가 깎여요",
    look: { mood: "normal", stage: 2 },
  },
  jump: {
    name: "바이비 점프",
    desc: "눈보라를 피해 높이높이",
    look: { mood: "surprised", stage: 2 },
  },
  stack: {
    name: "선물 쌓기",
    desc: "타이밍 맞춰 차곡차곡",
    look: { mood: "happy", stage: 2 },
  },
};

/** 목록 오른쪽에 붙는 작은 기록 (키우기는 성장 단계, 게임은 최고 점수) */
function useRecords(): Record<ArcadeGame, string> {
  const pet = petStore.useValue();
  const best = bestScoreStore.useValue();
  return {
    pet: stageOf(petXp(pet)).name,
    catch: best.catch > 0 ? `최고 ${best.catch}점` : "",
    jump: best.jump > 0 ? `최고 ${best.jump}m` : "",
    stack: best.stack > 0 ? `최고 ${best.stack}층` : "",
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
  const records = useRecords();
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
      <ul className="space-y-2">
        {games.map((game, i) => {
          const g = GAMES[game];
          return (
            <li
              key={game}
              className="fade-up"
              style={{ animationDelay: `${0.12 + i * 0.07}s` }}
            >
              <button
                type="button"
                onClick={() => onPick(game)}
                className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-ink/50 p-2.5 text-left transition hover:border-gold/50 hover:bg-ink-3"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.04]">
                  <MyVibey
                    {...g.look}
                    className="h-10 w-10 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-cute text-[17px] leading-tight text-ivory">
                    {g.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-mist">
                    {g.desc}
                  </span>
                  {records[game] && (
                    <span className="mt-0.5 block font-mono text-[10px] text-gold-soft">
                      {records[game]}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-fog transition group-hover:translate-x-0.5 group-hover:text-ivory"
                  aria-hidden
                />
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
      {game === "catch" && <CatchGame />}
      {game === "jump" && <JumpGame />}
      {game === "stack" && <StackGame />}
    </div>
  );
}

export function gameName(game: ArcadeGame) {
  return GAMES[game].name;
}
