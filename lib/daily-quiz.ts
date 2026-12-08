/** 오늘의 초성 퀴즈. 한국 날짜마다 한 문제씩 차례로 나온다 */

import { createJsonStore } from "@/lib/local-store";

export type Quiz = { word: string; topic: string; hint: string };

export const MAX_TRIES = 5;

const QUIZZES: Quiz[] = [
  {
    word: "눈사람",
    topic: "겨울",
    hint: "눈을 굴려 만든 친구, 해가 뜨면 녹아요",
  },
  { word: "광합성", topic: "과학", hint: "식물이 빛으로 양분을 만드는 일" },
  { word: "훈민정음", topic: "역사", hint: "세종대왕이 만든 글자의 처음 이름" },
  { word: "붕어빵", topic: "음식", hint: "물고기 모양인데 팥이 들어 있어요" },
  { word: "삼각형", topic: "수학", hint: "변과 꼭짓점이 세 개씩" },
  { word: "거북선", topic: "역사", hint: "등에 뾰족한 침이 박힌 조선의 배" },
  { word: "무지개", topic: "자연", hint: "비 온 뒤 하늘에 뜨는 일곱 빛깔" },
  { word: "도서관", topic: "장소", hint: "책을 빌려 읽는 조용한 곳" },
  { word: "루돌프", topic: "겨울", hint: "코가 빨갛게 빛나는 사슴" },
  { word: "나침반", topic: "과학", hint: "바늘이 늘 북쪽을 가리켜요" },
  { word: "윷놀이", topic: "놀이", hint: "도, 개, 걸, 다음은?" },
  { word: "분수", topic: "수학", hint: "분자와 분모로 나타내는 수" },
  { word: "고슴도치", topic: "동물", hint: "위험하면 가시 공이 돼요" },
  { word: "독도", topic: "사회", hint: "우리나라 동쪽 끝에 있는 섬" },
  { word: "리코더", topic: "음악", hint: "구멍을 손가락으로 막으며 부는 악기" },
  { word: "목도리", topic: "겨울", hint: "바이비도 두르고 있어요" },
  { word: "화산", topic: "과학", hint: "마그마가 땅 위로 뿜어져 나와요" },
  { word: "비빔밥", topic: "음식", hint: "나물과 고추장을 넣고 쓱쓱" },
  { word: "소방관", topic: "직업", hint: "119에 전화하면 달려와요" },
  { word: "첨성대", topic: "역사", hint: "경주에 있는 별 보던 건축물" },
  { word: "문어", topic: "동물", hint: "다리가 여덟 개, 먹물을 뿜어요" },
  { word: "줄넘기", topic: "체육", hint: "두 발 모아 폴짝, 쌩쌩이도 있어요" },
  { word: "평행선", topic: "수학", hint: "끝없이 늘여도 만나지 않아요" },
  {
    word: "산타클로스",
    topic: "겨울",
    hint: "굴뚝으로 들어와 선물을 두고 가요",
  },
  { word: "민주주의", topic: "사회", hint: "국민이 나라의 주인이에요" },
  { word: "고드름", topic: "겨울", hint: "처마 끝에 거꾸로 매달려 자라요" },
  { word: "자석", topic: "과학", hint: "N극과 S극이 있어요" },
  {
    word: "속담",
    topic: "국어",
    hint: "'가는 말이 고와야 오는 말이 곱다' 같은 말",
  },
  { word: "떡국", topic: "음식", hint: "설날에 먹으면 한 살 더!" },
  { word: "색종이", topic: "미술", hint: "접으면 학도 되고 배도 돼요" },
  { word: "세종대왕", topic: "역사", hint: "만 원짜리 지폐에 계신 분" },
  { word: "펭귄", topic: "동물", hint: "날지 못하지만 수영은 선수예요" },
  { word: "각도기", topic: "수학", hint: "벌어진 정도를 재는 도구" },
  { word: "지구본", topic: "사회", hint: "빙글빙글 돌려 보는 둥근 세계지도" },
  { word: "현미경", topic: "과학", hint: "아주 작은 것을 크게 보여줘요" },
  { word: "사물놀이", topic: "음악", hint: "꽹과리, 징, 장구, 북" },
  { word: "군고구마", topic: "음식", hint: "겨울에 호호 불며 먹는 노란 간식" },
  { word: "이순신", topic: "역사", hint: "명량과 한산도에서 이긴 장군" },
  { word: "올챙이", topic: "동물", hint: "뒷다리가 쏙, 앞다리가 쏙" },
  { word: "소수점", topic: "수학", hint: "3.14에서 3과 1 사이에 있어요" },
  { word: "눈썰매", topic: "겨울", hint: "언덕에서 쌩 하고 내려와요" },
  { word: "우체국", topic: "장소", hint: "편지와 소포를 보내는 곳" },
  {
    word: "의성어",
    topic: "국어",
    hint: "'멍멍', '쨍그랑'처럼 소리를 흉내 낸 말",
  },
  { word: "태양계", topic: "과학", hint: "수성부터 해왕성까지 한 가족" },
  { word: "숨바꼭질", topic: "놀이", hint: "꼭꼭 숨어라, 머리카락 보일라" },
  { word: "한라산", topic: "사회", hint: "제주도 한가운데 있는 산" },
  {
    word: "크레파스",
    topic: "미술",
    hint: "손에 묻는 알록달록한 막대 색칠 도구",
  },
  { word: "민들레", topic: "자연", hint: "후 불면 하얀 씨앗이 날아가요" },
  { word: "떡볶이", topic: "음식", hint: "빨갛고 매콤한 분식의 왕" },
  {
    word: "정사각형",
    topic: "수학",
    hint: "네 변의 길이와 네 각이 모두 같아요",
  },
  { word: "이글루", topic: "겨울", hint: "눈 벽돌로 지은 둥근 집" },
  { word: "애국가", topic: "음악", hint: "동해물과 백두산이…" },
  { word: "다람쥐", topic: "동물", hint: "도토리를 볼에 가득 넣어요" },
  { word: "받아쓰기", topic: "국어", hint: "선생님이 불러주면 그대로 적어요" },
  { word: "온도계", topic: "과학", hint: "오늘 얼마나 추운지 숫자로 알려줘요" },
  { word: "투표", topic: "사회", hint: "반장 뽑을 때 종이에 이름을 적어요" },
];

/** 날짜 키("YYYY-MM-DD")에 해당하는 문제 */
export function quizOf(dateKey: string): Quiz {
  const day = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  return QUIZZES[day % QUIZZES.length];
}

const INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

export function initialOf(char: string): string {
  const code = char.charCodeAt(0) - 0xac00;
  return code >= 0 && code < 11172 ? INITIALS[Math.floor(code / 588)] : char;
}

/** 자모가 분리된 글자와 띄어쓰기를 정리한다 */
export const normalizeGuess = (text: string) =>
  text.normalize("NFC").replace(/\s/g, "");

export type QuizState = {
  date: string;
  guesses: string[];
  hinted: boolean;
  /** 연속으로 맞힌 날 수와 마지막으로 맞힌 날 */
  streak: number;
  lastSolved: string;
};

export const quizStore = createJsonStore<QuizState>("vibeclass:vibey-quiz", {
  date: "",
  guesses: [],
  hinted: false,
  streak: 0,
  lastSolved: "",
});

/** 저장된 상태를 오늘 것으로 맞춘다 (날이 바뀌었으면 시도와 힌트를 비운다) */
export function quizToday(state: QuizState, today: string): QuizState {
  return state.date === today
    ? state
    : { ...state, date: today, guesses: [], hinted: false };
}

/** 맞혔을 때 받는 눈송이: 기본 40, 힌트 -10, 틀릴 때마다 -5 */
export function quizReward(hinted: boolean, wrong: number): number {
  return 40 - (hinted ? 10 : 0) - wrong * 5;
}
