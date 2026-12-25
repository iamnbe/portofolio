"use client";

import { useState } from "react";
import { Part } from "@/components/Part";
import { type Kind, places } from "@/content/site";
import { set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

const kinds: { key: Kind | "All"; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Code", label: "Code" },
  { key: "Camera", label: "Camera" },
  { key: "Crew", label: "Event crew" },
  { key: "Cafe", label: "Cafe" },
  { key: "Study", label: "Study" },
];

/** Legenda peta: semua tempat dalam satu daftar yang cepat dibaca. */
export function PlaceIndex() {
  const [kind, setKind] = useState<Kind | "All">("All");
  const found = useStore((s) => s.found);
  const list = places.filter((p) => kind === "All" || p.kind === kind);
  const hover = (n: number | null) => world.current?.hover(n);
  return (
    <Part name="index" title="index-title" flow>
      <div className="index-body" data-solid>
        <h2 id="index-title">Every place, on one page</h2>
        <div className="chips" role="group" aria-label="Filter places">
          {kinds.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>
              {label}
            </button>
          ))}
        </div>
        <ol className="places">
          {list.map((p) => (
            <li key={p.n}>
              <button type="button" onClick={() => set({ open: p.n })} onPointerEnter={(e) => e.pointerType === "mouse" && hover(p.n)} onPointerLeave={() => hover(null)} onFocus={() => hover(p.n)} onBlur={() => hover(null)}>
                <span className="num" data-found={found.includes(p.n) || undefined}>
                  {p.n}
                </span>
                <span className="who">
                  <b>{p.role}</b>
                  <span>{p.org}</span>
                </span>
                <i aria-hidden="true" />
                <span className="year">{p.period}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Part>
  );
}
