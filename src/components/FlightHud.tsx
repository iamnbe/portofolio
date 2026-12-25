"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { placeOf } from "@/lib/bits";
import { endFlight } from "@/lib/go";
import { say, set, useStore } from "@/lib/store";

type Info = { taken: number; total: number; seconds: number; finished: boolean; over: number | null };
const BEST = "plot-best";
const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };
const show = (s: number) => s.toFixed(1);

/** Papan kecil selama pengunjung menerbangkan pesawatnya sendiri. */
export function FlightHud() {
  const flying = useStore((s) => s.flying);
  const [info, setInfo] = useState<Info | null>(null);
  const [best, setBest] = useState(0);

  useEffect(() => {
    if (!flying) return;
    setBest(readBest());
    document.documentElement.toggleAttribute("data-flying", true);
    const tick = (e: Event) => {
      const next = (e as CustomEvent<Info>).detail;
      setInfo((old) => (old && old.taken === next.taken && old.over === next.over && Math.floor(old.seconds * 5) === Math.floor(next.seconds * 5) ? old : next));
      if (!next.finished) return;
      const record = readBest();
      const isBest = !record || next.seconds < record;
      if (isBest) { try { localStorage.setItem(BEST, String(next.seconds)); } catch {} setBest(next.seconds); }
      say(isBest ? `All 12 zeros in ${show(next.seconds)} seconds. New best.` : `All 12 zeros in ${show(next.seconds)} seconds. Best is ${show(record)}.`);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && endFlight();
    const hold = (e: Event) => e.preventDefault();
    addEventListener("wheel", hold, { passive: false });
    addEventListener("touchmove", hold, { passive: false });
    addEventListener("flight", tick);
    addEventListener("keydown", key);
    return () => {
      document.documentElement.removeAttribute("data-flying");
      removeEventListener("flight", tick);
      removeEventListener("keydown", key);
      removeEventListener("wheel", hold);
      removeEventListener("touchmove", hold);
      setInfo(null);
    };
  }, [flying]);

  if (!flying) return null;
  const place = info?.over ? placeOf(info.over) : null;
  return (
    <div className="flight" data-solid>
      <div className="flight-top">
        <p>
          <b>{info?.taken ?? 0}</b> of 12 zeros
          <small>
            {show(info?.seconds ?? 0)} s{best > 0 && `, best ${show(best)} s`}
          </small>
        </p>
        <button type="button" className="button solid" onClick={endFlight}>
          Land
        </button>
      </div>
      <p className="flight-help" data-on={(info?.taken ?? 0) === 0 || undefined}>
        The plane follows your finger, your mouse, or the arrow keys. Catch the zero above every empty plot.
      </p>
      {place && (
        <button type="button" className="flight-place" onClick={() => { endFlight(); set({ open: place.n }); }}>
          <b>{place.role}</b>
          <span>{place.org}</span>
          <Icon name="next" size={18} />
        </button>
      )}
    </div>
  );
}
