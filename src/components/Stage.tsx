"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SectionArrows } from "@/components/SectionArrows";
import { labels, projects } from "@/content/site";
import { coverUrl } from "@/lib/assets";
import { stage } from "@/lib/stage/current";
import { canRender3D } from "@/lib/stage/support";

/**
 * Kanvas 3D di belakang halaman utama. Halaman tampil dulu dengan gambar diam,
 * lalu Three.js dimuat setelah browser selesai dengan hal yang lebih penting.
 * Komponen ini ada di layout, jadi 3D tidak dibuat ulang saat berpindah halaman.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const home = usePathname() === "/";
  const [ready, setReady] = useState(false);
  const [clear, setClear] = useState(false);

  useEffect(() => {
    if (!home || ready) return;
    let cancelled = false;
    const showStill = () => document.documentElement.classList.add("stage-off");
    const start = async () => {
      if (!canRender3D()) return showStill();
      const { createStage } = await import("@/lib/stage/engine");
      await document.fonts.ready;
      if (cancelled || !canvas.current) return;
      stage.current ??= createStage(
        canvas.current,
        projects.map((p) => ({ title: p.title, note: labels.noScreens, src: coverUrl(p) })),
      );
      if (stage.current) setReady(true);
      else showStill();
    };
    const whenIdle = () =>
      "requestIdleCallback" in window ? requestIdleCallback(() => void start(), { timeout: 1500 }) : setTimeout(() => void start(), 200);
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
    };
  }, [home, ready]);

  useLayoutEffect(() => {
    if (!home || !ready) return;
    stage.current?.mount();
    return () => stage.current?.unmount();
  }, [home, ready]);

  return (
    <>
      <div className={`poster ${home ? "" : "invisible"}`} aria-hidden="true" />
      <canvas ref={canvas} aria-hidden="true" className={`stage ${ready ? "opacity-100" : "opacity-0"}`} />
      {home && (
        <div className="stage-controls">
          {ready && (
            <button
              type="button"
              className="chip wipe-button"
              onClick={() => {
                stage.current?.setClear(!clear);
                setClear(!clear);
              }}
            >
              {clear ? labels.fog : labels.wipe}
            </button>
          )}
          <SectionArrows />
        </div>
      )}
    </>
  );
}
