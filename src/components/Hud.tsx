"use client";

import { useEffect, useState } from "react";
import { Go } from "@/components/Go";
import { Icon } from "@/components/Icons";
import { Mark } from "@/components/Mark";
import { site } from "@/content/site";
import { TOTAL } from "@/lib/bits";
import { clockText, setSun } from "@/lib/go";
import { set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** Matahari yang bisa digeser untuk mengubah jam di papan. */
function Sun() {
  const hour = useStore((s) => s.hour);
  const manual = useStore((s) => s.manual);
  const dark = useStore((s) => s.dark);
  return (
    <div className="sun" data-solid>
      <input
        type="range"
        min={0}
        max={23.75}
        step={0.25}
        value={hour}
        aria-label="Time of day on the board"
        aria-valuetext={clockText(hour)}
        data-night={dark || undefined}
        onChange={(e) => setSun(+e.target.value)}
      />
      <button type="button" onClick={() => setSun(null)} disabled={!manual} aria-label={manual ? `${clockText(hour)}. Let the time follow the story again` : `${clockText(hour)}`}>
        {clockText(hour)}
      </button>
    </div>
  );
}

/** Tahan untuk melihat papan dari atas. */
function Above() {
  const above = useStore((s) => s.above);
  const hold = (on: boolean) => {
    set({ above: on });
    document.documentElement.toggleAttribute("data-above", on);
    world.current?.above(on);
  };
  return (
    <button
      type="button"
      className="above"
      aria-label="Hold to look from above"
      aria-pressed={above}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        hold(true);
      }}
      onPointerUp={() => hold(false)}
      onPointerCancel={() => hold(false)}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          hold(true);
        }
      }}
      onKeyUp={() => hold(false)}
      onBlur={() => above && hold(false)}
    >
      <Icon name="eye" />
      <span>Hold to look from above</span>
    </button>
  );
}

export function Hud() {
  const found = useStore((s) => s.found.length);
  const section = useStore((s) => s.section);
  const flying = useStore((s) => s.flying);
  const stage = useStore((s) => s.stage);
  const note = useStore((s) => s.note);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!note) return;
    setShown(true);
    const id = setTimeout(() => setShown(false), 4200);
    return () => clearTimeout(id);
  }, [note]);
  useEffect(() => {
    if (flying) setShown(false);
  }, [flying]);
  const walking = section.startsWith("stop:");
  return (
    <>
      <header className="top" data-hidden={flying || undefined}>
        <Go to="hero" className="home" label={`${site.name}, back to the start`}>
          <Mark />
          <span className="home-name" data-on={section !== "hero" || undefined}>
            {site.name}
          </span>
        </Go>
        {stage === "on" && <Sun />}
        <button type="button" className="menu-button" onClick={() => set({ menu: true })} aria-haspopup="dialog" aria-label="Menu">
          <Icon name="menu" />
          <span>Menu</span>
        </button>
      </header>
      {stage === "on" && !flying && walking && <Above />}
      <p className="note" role="status" data-on={shown || undefined}>
        {note?.text}
        {note && found > 0 && <small>{found === TOTAL ? "All 13 secrets found" : `${found} of ${TOTAL} secrets found`}</small>}
      </p>
    </>
  );
}
