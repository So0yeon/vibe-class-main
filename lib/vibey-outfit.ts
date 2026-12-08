/** 바이비 꾸미기 아이템. 그림은 120×120 좌표계, 장식은 무늬 없이 단색 위주 */

export type OutfitSlot = "hat" | "face" | "neck";
export type Outfit = Partial<Record<OutfitSlot, string | null>>;

export type OutfitItem = {
  id: string;
  slot: OutfitSlot;
  name: string;
  price: number;
  svg: string;
};

export const OUTFIT_SLOTS: { slot: OutfitSlot; name: string }[] = [
  { slot: "hat", name: "모자" },
  { slot: "face", name: "얼굴" },
  { slot: "neck", name: "목" },
];

const scarfSvg = (color: string, shade: string) =>
  `<path d="M23 69q37 16 74 0v8q-37 16-74 0z" fill="${color}"/><path d="M78 76l6 20 9-3-5-18z" fill="${shade}"/>`;

export const DEFAULT_SCARF = scarfSvg("#D6B47A", "#C9A160");
export const DEFAULT_HAT = `<path d="M31 30q29-30 58 0q-29-9-58 0z" fill="#ECE6D9"/><path d="M30 31q30-10 60 0v7q-30-10-60 0z" fill="#ECE6D9"/><circle cx="60" cy="8" r="7" fill="#ECE6D9"/>`;

export const OUTFIT_ITEMS: OutfitItem[] = [
  {
    id: "sprout",
    slot: "hat",
    name: "새싹",
    price: 40,
    svg: `<path d="M60 17V8" stroke="#5E9B62" stroke-width="3" stroke-linecap="round"/><path d="M60 9q-3-9-15-7q3 10 15 7zM60 9q3-9 15-7q-3 10-15 7z" fill="#7DBB7F"/>`,
  },
  {
    id: "santa",
    slot: "hat",
    name: "산타 모자",
    price: 80,
    svg: `<path d="M33 31Q42 3 66 4Q88 5 98 25Q88 19 82 20L87 31Q60 20 33 31z" fill="#C8475F"/><path d="M30 31q30-11 60 0v7q-30-10-60 0z" fill="#F4F0E6"/><circle cx="98" cy="27" r="6" fill="#F4F0E6"/>`,
  },
  {
    id: "antlers",
    slot: "hat",
    name: "루돌프 뿔",
    price: 120,
    svg: `<path d="M44 20Q38 12 37 3M39 12L29 8M76 20Q82 12 83 3M81 12L91 8" fill="none" stroke="#9A6B42" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: "grad",
    slot: "hat",
    name: "학사모",
    price: 200,
    svg: `<path d="M39 20v10q21-8 42 0V20z" fill="#34405E"/><path d="M60 4l36 12-36 12-36-12z" fill="#46557C"/><path d="M60 16l28 4v13" fill="none" stroke="#EAD5A8" stroke-width="2.2"/><circle cx="88" cy="35" r="3" fill="#EAD5A8"/>`,
  },
  {
    id: "crown",
    slot: "hat",
    name: "왕관",
    price: 300,
    svg: `<path d="M38 28L34 6l14 9L60 2l12 13 14-9-4 22q-22-8-44 0z" fill="#F0C75E"/><circle cx="60" cy="18" r="3.2" fill="#C8475F"/>`,
  },
  {
    id: "blush",
    slot: "face",
    name: "볼터치",
    price: 30,
    svg: `<ellipse cx="33" cy="63" rx="6" ry="3.8" fill="#F29BB5"/><ellipse cx="87" cy="63" rx="6" ry="3.8" fill="#F29BB5"/>`,
  },
  {
    id: "glasses",
    slot: "face",
    name: "동글 안경",
    price: 60,
    svg: `<g fill="none" stroke="#3B2A20" stroke-width="2.6"><circle cx="41.5" cy="53" r="10"/><circle cx="78.5" cy="53" r="10"/><path d="M51.5 51q8.5-5 17 0"/></g>`,
  },
  {
    id: "rednose",
    slot: "face",
    name: "빨간 코",
    price: 70,
    svg: `<circle cx="60" cy="56" r="5.5" fill="#DB4B5E"/><circle cx="58.2" cy="54.2" r="1.5" fill="#F7C0C8"/>`,
  },
  {
    id: "sunglasses",
    slot: "face",
    name: "선글라스",
    price: 150,
    svg: `<path d="M28 46h64v4q-1 12-13 12q-11 0-13-11h-12q-2 11-13 11q-12 0-13-12z" fill="#1F2430"/><path d="M34 50l7 0M72 50l7 0" stroke="#7F8CA6" stroke-width="2" stroke-linecap="round"/>`,
  },
  {
    id: "redscarf",
    slot: "neck",
    name: "빨간 목도리",
    price: 40,
    svg: scarfSvg("#C8475F", "#A83850"),
  },
  {
    id: "greenscarf",
    slot: "neck",
    name: "초록 목도리",
    price: 40,
    svg: scarfSvg("#5E9B77", "#4B8263"),
  },
  {
    id: "bowtie",
    slot: "neck",
    name: "나비넥타이",
    price: 90,
    svg: `<path d="M60 78L43 69v18zM60 78l17-9v18z" fill="#C8475F"/><circle cx="60" cy="78" r="4.5" fill="#A83850"/>`,
  },
  {
    id: "bell",
    slot: "neck",
    name: "방울 목걸이",
    price: 130,
    svg: `<path d="M24 69q36 16 72 0v5q-36 16-72 0z" fill="#C8475F"/><circle cx="60" cy="86" r="8" fill="#F0C75E"/><path d="M53 86h14M60 87v5" stroke="#8D6A22" stroke-width="2" stroke-linecap="round"/>`,
  },
];

export function outfitSvg(slot: OutfitSlot, id: string | null | undefined) {
  return OUTFIT_ITEMS.find((i) => i.slot === slot && i.id === id)?.svg ?? null;
}
