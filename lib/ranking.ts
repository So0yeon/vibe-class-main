/** 미니게임 주간 랭킹의 규칙. 서버·클라이언트 공용 */

import { kstDateKey } from "@/lib/season";

export type RankedGame =
  "catch" | "jump" | "stack" | "memory" | "snowball" | "sled";

/** 게임 이름·단위와, 정상적인 플레이로는 넘기 힘든 점수 상한 */
export const RANKED_GAMES: Record<
  RankedGame,
  { name: string; unit: string; maxScore: number }
> = {
  catch: { name: "눈송이 받기", unit: "점", maxScore: 5000 },
  jump: { name: "바이비 점프", unit: "m", maxScore: 2500 },
  stack: { name: "선물 쌓기", unit: "층", maxScore: 300 },
  memory: { name: "먹물 기억력", unit: "단계", maxScore: 60 },
  snowball: { name: "눈싸움", unit: "점", maxScore: 250 },
  sled: { name: "바이비 썰매", unit: "m", maxScore: 5000 },
};

export function isRankedGame(value: unknown): value is RankedGame {
  return typeof value === "string" && Object.hasOwn(RANKED_GAMES, value);
}

export type RankEntry = { id: number; nickname: string; score: number };
export type SubmitResult = { id: number; rank: number; entries: RankEntry[] };

/** 이번 주 월요일 날짜 키 (한국 시간) */
export function kstWeekKey(now: Date = new Date()): string {
  const [y, m, d] = kstDateKey(now).split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

/**
 * 닉네임은 직접 쓰지 않고 정해진 단어를 조합한다.
 * 아이들이 쓰는 사이트라 실명이나 욕설이 올라올 길을 처음부터 막는다.
 */
const ADJECTIVES = [
  "졸린",
  "신난",
  "배고픈",
  "용감한",
  "수줍은",
  "반짝이는",
  "포근한",
  "씩씩한",
  "엉뚱한",
  "느긋한",
  "재빠른",
  "말랑한",
  "행복한",
  "똑똑한",
  "동그란",
  "따뜻한",
];
const NOUNS = [
  "문어",
  "펭귄",
  "눈사람",
  "고래",
  "북극곰",
  "루돌프",
  "다람쥐",
  "수달",
  "붕어빵",
  "군고구마",
  "코코아",
  "호빵",
  "토끼",
  "고양이",
  "해파리",
  "썰매",
];

/** 댓글은 두 단어만, 미니게임은 뒤에 번호를 붙인다. */
const names = ADJECTIVES.flatMap((word) =>
  NOUNS.map((noun) => word + " " + noun),
);

export function randomCommentNickname(previous = ""): string {
  const old = names.indexOf(previous);
  const index = Math.floor(Math.random() * (names.length - (old >= 0 ? 1 : 0)));
  return names[old >= 0 && index >= old ? index + 1 : index];
}

export function isCommentNickname(value: unknown): value is string {
  return typeof value === "string" && names.includes(value);
}

export function randomNickname(): string {
  return randomCommentNickname() + " " + (1 + Math.floor(Math.random() * 99));
}

export function isValidNickname(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const split = value.lastIndexOf(" ");
  return (
    isCommentNickname(value.slice(0, split)) &&
    /^[1-9]\d?$/.test(value.slice(split + 1))
  );
}
