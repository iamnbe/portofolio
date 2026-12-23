"use client";

import { useEffect, useState } from "react";
import { labels } from "@/content/site";
import { stage } from "@/lib/stage/current";

const sections = () => [...document.querySelectorAll<HTMLElement>("[data-scene]")];

/** Nomor bagian yang paling dekat dengan tengah layar. */
function nearest(list: HTMLElement[]) {
  const middle = scrollY + innerHeight / 2;
  const distance = (s: HTMLElement) => Math.abs(s.offsetTop + s.offsetHeight / 2 - middle);
  return list.reduce((best, s, i) => (distance(s) < distance(list[best]) ? i : best), 0);
}

function move(step: 1 | -1) {
  if (stage.current) return void stage.current.go(step);
  const list = sections();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  list[nearest(list) + step]?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
}

/** Tombol kecil untuk pindah satu bagian ke atas atau ke bawah. */
export function SectionArrows() {
  const [edge, setEdge] = useState({ first: true, last: false });

  useEffect(() => {
    const update = () => {
      const list = sections();
      const i = nearest(list);
      setEdge((old) => (old.first === (i === 0) && old.last === (i === list.length - 1) ? old : { first: i === 0, last: i === list.length - 1 }));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  return (
    <div className="arrows" role="group" aria-label={labels.sections}>
      <button type="button" aria-label={labels.previousSection} aria-disabled={edge.first} onClick={() => move(-1)}>
        <Chevron d="M5 12.5 10 7.5l5 5" />
      </button>
      <button type="button" aria-label={labels.nextSection} aria-disabled={edge.last} onClick={() => move(1)}>
        <Chevron d="M5 7.5l5 5 5-5" />
      </button>
    </div>
  );
}

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
