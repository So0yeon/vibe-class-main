"use client";

import { useEffect, useRef } from "react";
import { GAME_H, GAME_W, type GameInput } from "@/components/vibey/game-core";
import { vibeyDataUri, wardrobeStore, type VibeyLook } from "@/lib/vibey";

type Frame = (
  ctx: CanvasRenderingContext2D,
  dt: number,
  input: GameInput,
) => void;

/**
 * 캔버스 하나에 게임 루프를 돌린다.
 * - DPR 보정, 포인터/터치 드래그, 방향키(캔버스에 포커스가 있을 때만) 입력
 * - 탭 전환 등으로 프레임이 멀리 벌어지면 dt를 잘라 순간이동을 막는다
 */
export function useCanvasGame(running: boolean, frame: Frame) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(frame);
  const input = useRef<GameInput>({
    pointerX: null,
    left: false,
    right: false,
    press: false,
    pressAt: null,
    digit: null,
  });

  useEffect(() => {
    frameRef.current = frame;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GAME_W * dpr;
    canvas.height = GAME_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const toLocalX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * GAME_W;
    };
    const onPointer = (e: PointerEvent) => {
      input.current.pointerX = toLocalX(e.clientX);
    };
    const onDown = (e: PointerEvent) => {
      onPointer(e);
      if (!e.isPrimary || e.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      input.current.press = true;
      input.current.pressAt = {
        x: toLocalX(e.clientX),
        y: ((e.clientY - rect.top) / rect.height) * GAME_H,
      };
    };
    const onLeave = () => {
      input.current.pointerX = null;
    };
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === " ") {
        if (down && !e.repeat) input.current.press = true;
        e.preventDefault();
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        if (down && !e.repeat) input.current.digit = Number(e.key);
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "a") input.current.left = down;
      else if (e.key === "ArrowRight" || e.key === "d")
        input.current.right = down;
      else return;
      input.current.pointerX = null;
      e.preventDefault();
    };
    const keyDown = onKey(true);
    const keyUp = onKey(false);

    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("keydown", keyDown);
    canvas.addEventListener("keyup", keyUp);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(2, (now - last) / (1000 / 60));
      last = now;
      frameRef.current(ctx, running ? dt : 0, input.current);
      input.current.press = false;
      input.current.pressAt = null;
      input.current.digit = null;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("keydown", keyDown);
      canvas.removeEventListener("keyup", keyUp);
    };
  }, [running]);

  return canvasRef;
}

/** 캔버스에 그릴 바이비 이미지. 차림을 따로 주지 않으면 내가 꾸민 차림 */
export function useVibeyImage(look: VibeyLook) {
  const ref = useRef<HTMLImageElement | null>(null);
  const { equipped } = wardrobeStore.useValue();
  const src = vibeyDataUri({ outfit: equipped, ...look });
  useEffect(() => {
    const img = new Image();
    img.src = src;
    ref.current = img;
  }, [src]);
  return ref;
}

export function drawBackdrop(ctx: CanvasRenderingContext2D, t: number) {
  const g = ctx.createLinearGradient(0, 0, 0, GAME_H);
  g.addColorStop(0, "#0d1814");
  g.addColorStop(1, "#16201b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // 멀리 반짝이는 별
  for (let i = 0; i < 18; i++) {
    const x = (i * 53) % GAME_W;
    const y = (i * 97) % (GAME_H - 80);
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t / 30 + i);
    ctx.fillStyle = "#ead5a8";
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
}
