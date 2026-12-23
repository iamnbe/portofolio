"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { glideTo, glideToElement } from "@/lib/scroll";

type Props = { to: string; className?: string; label?: string; onGo?: () => void; children: ReactNode };

/** Tautan ke satu bagian halaman utama. Kalau bagiannya ada di halaman ini, halaman meluncur ke sana. */
export function HomeLink({ to, className, label, onGo, children }: Props) {
  return (
    <Link
      href={to === "top" ? "/" : `/#${to}`}
      className={className}
      aria-label={label}
      onClick={(e) => {
        onGo?.();
        if (e.metaKey || e.ctrlKey || e.shiftKey || !document.querySelector("[data-pin]")) return;
        const section = document.getElementById(to);
        if (!section && to !== "top") return;
        e.preventDefault();
        if (section) glideToElement(section);
        else glideTo(0);
      }}
    >
      {children}
    </Link>
  );
}
