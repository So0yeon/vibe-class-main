"use client";

import { Lightbulb, Snowflake } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MyVibey } from "@/components/vibey/MyVibey";
import {
  MAX_TRIES,
  initialOf,
  normalizeGuess,
  quizOf,
  quizReward,
  quizStore,
  quizToday,
} from "@/lib/daily-quiz";
import { kstDateKey, previousDateKey } from "@/lib/season";
import { useKstToday } from "@/lib/use-today";
import { addCoins } from "@/lib/vibey";

/** 하루 한 문제 초성 퀴즈. 틀려도 자리가 맞은 글자는 열린다 */
export function QuizGame() {
  const today = useKstToday(kstDateKey());
  const quiz = quizOf(today);
  const state = quizToday(quizStore.useValue(), today);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  const { guesses, hinted } = state;
  const solved = guesses.includes(quiz.word);
  const done = solved || guesses.length >= MAX_TRIES;
  const letters = [...quiz.word];
  const reward = quizReward(hinted, guesses.length - (solved ? 1 : 0));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // 다른 탭에서 이미 풀었을 수 있으니 저장된 값으로 다시 확인한다
    const now = quizToday(quizStore.get(), today);
    const guess = normalizeGuess(text);
    if (
      !guess ||
      now.guesses.includes(quiz.word) ||
      now.guesses.length >= MAX_TRIES
    )
      return;
    if ([...guess].length !== letters.length) {
      setNote(`${letters.length}글자예요`);
      return;
    }
    if (now.guesses.includes(guess)) {
      setNote("이미 써본 답이에요");
      return;
    }
    setText("");
    const next = { ...now, guesses: [...now.guesses, guess] };
    if (guess === quiz.word) {
      next.streak =
        now.lastSolved === previousDateKey(today) ? now.streak + 1 : 1;
      next.lastSolved = today;
      addCoins(quizReward(now.hinted, now.guesses.length));
    } else {
      setNote("아쉬워요! 다시 생각해봐요");
    }
    quizStore.set(next);
  };

  return (
    <div className="text-center">
      <MyVibey
        mood={solved ? "happy" : done ? "surprised" : "normal"}
        stage={2}
        className="vibey-bob mx-auto h-20 w-20"
      />
      <p className="mt-1 font-cute text-xl text-ivory">오늘의 초성 퀴즈</p>
      <p className="text-[11px] text-gold-soft">주제: {quiz.topic}</p>

      <div
        className="mt-3 flex justify-center gap-1"
        role="img"
        aria-label={
          done
            ? `정답 ${quiz.word}`
            : `초성 ${letters.map(initialOf).join(" ")}`
        }
      >
        {letters.map((letter, i) => {
          const open = done || guesses.some((g) => [...g][i] === letter);
          return (
            <span
              key={i}
              className={`grid aspect-square min-w-0 max-w-11 flex-1 place-items-center rounded-lg border text-lg font-semibold ${
                open
                  ? "border-gold/70 bg-gold/15 text-ivory"
                  : "border-line-strong bg-ink/50 text-mist"
              }`}
            >
              {open ? letter : initialOf(letter)}
            </span>
          );
        })}
      </div>

      {done ? (
        <div className="mt-3" role="status">
          <p className="text-sm text-ivory">
            {solved ? "정답이에요! ✦" : `정답: ${quiz.word}`}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-mist">
            {quiz.hint}
          </p>
          {solved && (
            <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-gold-soft">
              <Snowflake className="h-3 w-3" aria-hidden />
              눈송이 +{reward} · {state.streak}일 연속 정답
            </p>
          )}
          <p className="mt-3 text-[11px] text-fog">내일 새로운 문제로 만나요</p>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="mt-3 flex gap-1.5">
            <input
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setNote("");
              }}
              aria-label="정답"
              placeholder="정답은?"
              autoComplete="off"
              maxLength={20}
              className="min-w-0 flex-1 rounded-full border border-line-strong bg-ink/60 px-3 py-2 text-base text-ivory placeholder:text-fog focus:border-gold/50 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-ivory px-3 text-xs font-semibold text-ink transition hover:bg-gold-soft"
            >
              확인
            </button>
          </form>
          <p role="status" className="mt-1.5 min-h-4 text-[11px] text-rose-300">
            {note}
          </p>
          {hinted ? (
            <p className="text-[12px] leading-relaxed text-ivory">
              {quiz.hint}
            </p>
          ) : (
            <button
              type="button"
              onClick={() =>
                quizStore.update((s) => ({
                  ...quizToday(s, today),
                  hinted: true,
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-line-strong px-3 py-1.5 text-[11px] text-mist transition hover:border-gold/50 hover:text-ivory"
            >
              <Lightbulb className="h-3 w-3" aria-hidden />
              힌트 보기 (보상 -10)
            </button>
          )}
          <p className="mt-2 text-[10px] text-fog">
            남은 기회 {MAX_TRIES - guesses.length}번 · 맞히면 눈송이 {reward}개
          </p>
          {guesses.length > 0 && (
            <p className="mt-1 text-[10px] text-fog">
              써본 답: {guesses.join(", ")}
            </p>
          )}
        </>
      )}
    </div>
  );
}
