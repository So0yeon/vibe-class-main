"use client";

import { ArrowDown, CirclePlay, X } from "lucide-react";

import { useRef, useState } from "react";

const steps = [
  "‘수업자료 둘러보기’를 누르세요",
  "검색창에 ‘분수’를 입력하세요",
  "필요한 자료의 책갈피를 누르세요",
  "‘분수’ 옆의 ×를 눌러 검색을 지우세요",
  "‘찜’을 눌러 저장한 자료만 모아 보세요",
  "이 브라우저에 찜한 자료가 모였어요",
];

export function HeroActions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  function openGuide() {
    const player = video.current;
    if (!player) return;
    setFailed(false);
    dialog.current?.showModal();
    if (!player.src || player.error) player.src = "/guide/usage.mp4?v=2";
    void player.play().catch(() => {
      if (player.error) setFailed(true);
    });
  }
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <a
        href="#archive"
        className="group inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3.5 text-[15px] font-semibold text-ink transition duration-500 hover:bg-gold-soft hover:shadow-[0_10px_40px_-10px_rgba(214,180,122,0.7)]"
      >
        수업자료 둘러보기
        <ArrowDown
          className="h-4 w-4 transition-transform duration-500 group-hover:translate-y-0.5"
          aria-hidden
        />
      </a>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={openGuide}
        className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-gold/60 px-3 py-3 text-sm font-semibold text-gold-soft transition hover:bg-gold/10 sm:px-5 sm:text-[15px]"
      >
        <CirclePlay className="size-5" aria-hidden />
        사용법 영상
      </button>
      <dialog
        ref={dialog}
        aria-label="사용법 영상"
        onClose={() => video.current?.pause()}
        className="m-auto max-h-[calc(100dvh-24px)] w-[min(960px,100vw-24px)] max-w-none overflow-auto rounded-2xl border border-line bg-ink-2 p-3 text-ivory backdrop:bg-black/75"
      >
        <div className="mb-2 flex items-center justify-between pl-2">
          <h2 className="font-semibold">사용법 영상</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm hover:bg-white/10"
          >
            <X className="size-4" aria-hidden />
            닫기
          </button>
        </div>
        <video
          ref={video}
          className="aspect-video w-full rounded-lg bg-black"
          controls
          playsInline
          preload="none"
          poster="/guide/usage-poster.jpg?v=2"
          onError={() => setFailed(true)}
        />
        {failed && (
          <p role="alert">
            영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.
          </p>
        )}
        <details className="px-2 py-1 text-sm">
          <summary className="cursor-pointer py-3 text-gold-soft">
            글로 보기
          </summary>
          <ol className="list-decimal space-y-2 pl-5">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      </dialog>
    </div>
  );
}
