"use client";

import { useEffect, useRef, useState } from "react";
import type { StageHandle } from "@/lib/stage/engine";
import { canRender3D } from "@/lib/stage/support";

/**
 * Kanvas 3D di belakang halaman. Halaman tampil dulu dengan gambar diam,
 * lalu Three.js dimuat setelah browser selesai dengan hal yang lebih penting.
 */
export function Stage({ wipe, fog }: { wipe: string; fog: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<StageHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [clear, setClear] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const showStill = () => document.documentElement.classList.add("stage-off");
    const start = async () => {
      if (!canRender3D()) return showStill();
      const { createStage } = await import("@/lib/stage/engine");
      await document.fonts.ready;
      if (cancelled || !canvas.current) return;
      handle.current = createStage(canvas.current);
      if (handle.current) setReady(true);
      else showStill();
    };
    const whenIdle = () =>
      "requestIdleCallback" in window ? requestIdleCallback(() => void start(), { timeout: 1500 }) : setTimeout(() => void start(), 200);
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
      handle.current?.dispose();
      handle.current = null;
    };
  }, []);

  return (
    <>
      <div className="poster" aria-hidden="true" />
      <canvas ref={canvas} aria-hidden="true" className={`stage ${ready ? "opacity-100" : "opacity-0"}`} />
      {ready && (
        <button
          type="button"
          className="wipe-button"
          onClick={() => {
            handle.current?.setClear(!clear);
            setClear(!clear);
          }}
        >
          {clear ? fog : wipe}
        </button>
      )}
    </>
  );
}
