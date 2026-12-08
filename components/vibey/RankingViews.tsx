"use client";

import { Dices } from "lucide-react";
import { useEffect, useState } from "react";
import { createJsonStore } from "@/lib/local-store";
import {
  RANKED_GAMES,
  isValidNickname,
  randomNickname,
  type RankEntry,
  type RankedGame,
  type SubmitResult,
} from "@/lib/ranking";

const nicknameStore = createJsonStore("vibeclass:vibey-nickname", { name: "" });

/** 게임오버 화면의 "랭킹에 등록할까요?" */
export function RankingSubmit({
  game,
  score,
  onDone,
}: {
  game: RankedGame;
  score: number;
  onDone: (result: SubmitResult) => void;
}) {
  // 게임이 끝난 뒤에만 그려지므로 서버 렌더링과 어긋날 일이 없다
  const [nickname, setNickname] = useState(() => {
    const saved = nicknameStore.get().name;
    return isValidNickname(saved) ? saved : randomNickname();
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/ranking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game, nickname, score }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      nicknameStore.set({ name: nickname });
      onDone(data as SubmitResult);
    } catch (e) {
      const known = e instanceof Error && /[가-힣]/.test(e.message);
      setError(known ? (e as Error).message : "지금은 등록할 수 없어요.");
      setPending(false);
    }
  };

  return (
    <div className="mt-2 w-full">
      <p className="text-[10px] text-fog">랭킹에 등록할까요?</p>
      <div className="mt-0.5 flex items-center justify-center gap-1">
        <span className="font-cute text-[15px] text-ivory">{nickname}</span>
        <button
          type="button"
          onClick={() => setNickname(randomNickname())}
          disabled={pending}
          aria-label="다른 닉네임 뽑기"
          className="rounded-full p-1 text-mist transition hover:bg-white/10 hover:text-ivory"
        >
          <Dices className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="mt-1 rounded-full border border-gold/60 px-4 py-1.5 text-xs text-gold-soft transition hover:bg-gold/10 disabled:opacity-50"
      >
        {pending ? "등록 중…" : "등록하기"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-[10px] text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

/** 이번 주 TOP 10. 방금 등록했으면 그 결과를, 아니면 새로 불러와 보여준다 */
export function RankingBoard({
  game,
  result,
  onClose,
}: {
  game: RankedGame;
  result: SubmitResult | null;
  onClose: () => void;
}) {
  const [loaded, setLoaded] = useState<RankEntry[] | "error" | null>(null);
  const entries = result?.entries ?? loaded;
  const { unit } = RANKED_GAMES[game];

  useEffect(() => {
    if (result) return;
    let ignore = false;
    fetch(`/api/ranking?game=${game}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => !ignore && setLoaded(data.entries))
      .catch(() => !ignore && setLoaded("error"));
    return () => {
      ignore = true;
    };
  }, [game, result]);

  return (
    <div className="w-full">
      <p className="font-cute text-lg text-ivory">이번 주 TOP 10</p>
      {result && (
        <p className="text-[11px] text-gold-soft">
          이번 주 {result.rank.toLocaleString("ko-KR")}등이에요!
        </p>
      )}
      {entries === null ? (
        <p className="py-6 text-[11px] text-mist">불러오는 중…</p>
      ) : entries === "error" ? (
        <p className="py-6 text-[11px] text-mist">랭킹을 불러오지 못했어요</p>
      ) : entries.length === 0 ? (
        <p className="py-6 text-[11px] text-mist">
          아직 기록이 없어요. 첫 1등에 도전!
        </p>
      ) : (
        <ol className="mt-1.5 text-left text-[11px]">
          {entries.map((e, i) => (
            <li
              key={e.id}
              className={`flex items-center gap-1.5 rounded-md px-1.5 py-[3px] ${
                e.id === result?.id ? "bg-gold/20 text-ivory" : "text-mist"
              }`}
            >
              <span
                className={`w-4 shrink-0 text-right font-mono ${i < 3 ? "text-gold-soft" : "text-fog"}`}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{e.nickname}</span>
              <span className="shrink-0 font-mono text-ivory">
                {e.score.toLocaleString("ko-KR")}
                {unit}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-1 text-[10px] text-fog">매주 월요일에 새로 시작해요</p>
      <button
        type="button"
        onClick={onClose}
        className="mt-1.5 rounded-full border border-line-strong px-4 py-1.5 text-xs text-mist transition hover:text-ivory"
      >
        돌아가기
      </button>
    </div>
  );
}
