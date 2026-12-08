"use client";

import { Check, Snowflake } from "lucide-react";
import { useState } from "react";
import { Vibey } from "@/components/vibey/Vibey";
import { toast } from "@/lib/ui-events";
import { buyOutfit, equipOutfit, wardrobeStore } from "@/lib/vibey";
import {
  OUTFIT_ITEMS,
  OUTFIT_SLOTS,
  type OutfitItem,
  type OutfitSlot,
} from "@/lib/vibey-outfit";

type Props = {
  /** 사기 전에 입어보는 중인 아이템 */
  trying: OutfitItem | null;
  onTry: (item: OutfitItem | null) => void;
};

/** 미니게임에서 모은 눈송이로 사서 입히는 옷장 */
export function Wardrobe({ trying, onTry }: Props) {
  const { coins, owned, equipped } = wardrobeStore.useValue();
  const [slot, setSlot] = useState<OutfitSlot>("hat");

  const pick = (item: OutfitItem) => {
    if (!owned.includes(item.id)) {
      onTry(trying?.id === item.id ? null : item);
      return;
    }
    onTry(null);
    equipOutfit(item.slot, equipped[item.slot] === item.id ? null : item.id);
  };

  const buy = () => {
    if (!trying || !buyOutfit(trying)) return;
    toast(`${trying.name} 장만 완료! ✦`, "gold");
    onTry(null);
  };

  return (
    <div className="mt-3 rounded-2xl border border-line bg-ink/50 p-2">
      <div className="flex gap-1">
        {OUTFIT_SLOTS.map((s) => (
          <button
            key={s.slot}
            type="button"
            aria-pressed={slot === s.slot}
            onClick={() => {
              setSlot(s.slot);
              onTry(null);
            }}
            className={`flex-1 rounded-full py-1 text-[11px] transition ${
              slot === s.slot
                ? "bg-white/10 text-ivory"
                : "text-fog hover:text-ivory"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <ul className="mt-2 grid grid-cols-2 gap-1.5">
        {OUTFIT_ITEMS.filter((i) => i.slot === slot).map((item) => {
          const has = owned.includes(item.id);
          const wearing = has && equipped[slot] === item.id;
          const active = wearing || trying?.id === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => pick(item)}
                className={`w-full rounded-xl border px-1 py-1.5 transition hover:border-gold/50 ${
                  active ? "border-gold/70 bg-white/5" : "border-line"
                }`}
              >
                <Vibey
                  stage={1}
                  outfit={{ [slot]: item.id }}
                  className="mx-auto h-11 w-11"
                />
                <span className="block text-[10.5px] text-ivory">
                  {item.name}
                </span>
                <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[10px] text-mist">
                  {wearing ? (
                    <>
                      <Check className="h-2.5 w-2.5" aria-hidden />
                      입는 중
                    </>
                  ) : has ? (
                    "입히기"
                  ) : (
                    <>
                      <Snowflake className="h-2.5 w-2.5" aria-hidden />
                      {item.price}
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {trying ? (
        <button
          type="button"
          onClick={buy}
          disabled={coins < trying.price}
          className="mt-2 w-full rounded-full bg-ivory py-2 text-xs font-semibold text-ink transition hover:bg-gold-soft disabled:opacity-40"
        >
          {coins < trying.price
            ? `눈송이 ${trying.price - coins}개 부족해요`
            : `눈송이 ${trying.price}개로 사기`}
        </button>
      ) : (
        <p className="mt-2 text-[10px] text-fog">
          눌러서 미리 입어볼 수 있어요
        </p>
      )}
    </div>
  );
}
