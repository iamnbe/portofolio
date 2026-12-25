"use client";

import { GRID } from "@/lib/bits";
import { useStore } from "@/lib/store";

/** Logo sekaligus penanda kemajuan: titiknya menyala saat petaknya dilewati, dan berwarna saat rahasianya ditemukan. */
export function Mark({ className = "mark" }: { className?: string }) {
  const seen = useStore((s) => s.seen);
  const found = useStore((s) => s.found);
  return (
    <svg className={className} viewBox="0 0 45 45" aria-hidden="true">
      {GRID.flatMap((row, y) => row.map((n, x) => <rect key={`${x}${y}`} x={x * 9 + 1} y={y * 9 + 1} width="7" height="7" rx="1.8" data-state={!n ? "empty" : found.includes(n) ? "found" : seen.includes(n) ? "seen" : "todo"} />))}
    </svg>
  );
}
