"use client";

import { startFlight } from "@/lib/go";
import { useStore } from "@/lib/store";

export function FlyButton() {
  const on = useStore((s) => s.stage === "on");
  if (!on) return null;
  return (
    <button type="button" className="button" onClick={startFlight}>
      Take the controls
    </button>
  );
}
