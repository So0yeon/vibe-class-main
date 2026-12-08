"use client";

import type { ComponentProps } from "react";
import { Vibey } from "@/components/vibey/Vibey";
import { wardrobeStore } from "@/lib/vibey";

/** 내가 꾸민 차림의 바이비 */
export function MyVibey(props: Omit<ComponentProps<typeof Vibey>, "outfit">) {
  return <Vibey {...props} outfit={wardrobeStore.useValue().equipped} />;
}
