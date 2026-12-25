"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { anchor } from "@/lib/bits";
import { goTo } from "@/lib/scroll";
import { set } from "@/lib/store";

type Props = { to: string; className?: string; children: ReactNode; label?: string };

/** Tautan ke satu bagian halaman utama. Tetap berfungsi sebagai tautan biasa dari halaman lain. */
export function Go({ to, className, children, label }: Props) {
  return (
    <Link
      href={`/#${anchor(to)}`}
      className={className}
      aria-label={label}
      scroll={false}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || !document.querySelector("[data-part]")) return;
        e.preventDefault();
        set({ menu: false, open: null });
        // Menunggu dialog tertutup dulu, karena dialog mengunci gulir
        requestAnimationFrame(() => goTo(to));
      }}
    >
      {children}
    </Link>
  );
}
