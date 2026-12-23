"use client";

import { useEffect, useState } from "react";
import { Arrow } from "@/components/Arrow";
import { labels } from "@/content/site";
import { edges, step } from "@/lib/scroll";

/**
 * Tombol kecil untuk pindah satu bagian ke atas atau ke bawah. Sekaligus menandai kapan
 * menu di atas berada di bagian terang, supaya warnanya menyesuaikan.
 */
export function SectionArrows() {
  const [edge, setEdge] = useState({ first: true, last: false });

  useEffect(() => {
    const root = document.documentElement;
    const over = (y: number) =>
      [...document.querySelectorAll("[data-light]")].some((s) => {
        const { top, bottom } = s.getBoundingClientRect();
        return top <= y && bottom > y;
      });
    const update = () => {
      root.classList.toggle("light-top", over(36));
      root.classList.toggle("light-bottom", over(innerHeight - 60));
      const now = edges();
      setEdge((old) => (old.first === now.first && old.last === now.last ? old : now));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      root.classList.remove("light-top", "light-bottom");
    };
  }, []);

  return (
    <div className="arrows" role="group" aria-label={labels.sections}>
      <button type="button" className="-rotate-90" aria-label={labels.previousSection} aria-disabled={edge.first} onClick={() => step(-1)}>
        <Arrow />
      </button>
      <button type="button" className="rotate-90" aria-label={labels.nextSection} aria-disabled={edge.last} onClick={() => step(1)}>
        <Arrow />
      </button>
    </div>
  );
}
