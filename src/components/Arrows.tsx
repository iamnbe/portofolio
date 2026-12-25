"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { edges, step } from "@/lib/scroll";

/** Tombol kecil untuk pindah satu bagian ke atas atau ke bawah, tanpa perlu menggulir. */
export function Arrows() {
  const [edge, setEdge] = useState({ first: true, last: false });
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const look = () => {
      const now = edges();
      setEdge((old) => (old.first === now.first && old.last === now.last ? old : now));
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, []);
  // Di ujung atas tombol naiknya hilang, jadi fokus papan ketiknya dipindah dulu
  useEffect(() => {
    if (edge.first && document.activeElement === up.current) down.current?.focus({ preventScroll: true });
  }, [edge.first]);
  return (
    <div className="arrows" role="group" aria-label="Move through the page" data-first={edge.first || undefined}>
      <button ref={up} type="button" aria-label="Previous part" onClick={() => step(-1)}>
        <Icon name="up" size={20} />
      </button>
      <button ref={down} type="button" aria-label="Next part" aria-disabled={edge.last} onClick={() => step(1)}>
        <Icon name="under" size={20} />
      </button>
    </div>
  );
}
