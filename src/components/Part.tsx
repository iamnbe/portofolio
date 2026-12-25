"use client";

import type { ReactNode } from "react";
import { anchor } from "@/lib/bits";
import { useStore } from "@/lib/store";

type Props = { name: string; title: string; className?: string; flow?: boolean; children: ReactNode };

/**
 * Satu bagian halaman. Isinya diam di layar selama bagiannya dilihat, lalu bergantian dengan bagian berikutnya
 * sementara kameranya terbang. Dengan `flow`, isinya tergulir seperti halaman biasa.
 */
export function Part({ name, title, className = name, flow = false, children }: Props) {
  const on = useStore((s) => s.stage === "off" || s.section === name);
  return (
    <section className={className} data-part={name} id={anchor(name)} data-on={on || undefined} aria-labelledby={title}>
      {flow ? (
        children
      ) : (
        <div className="track">
          <div className="pin">{children}</div>
        </div>
      )}
    </section>
  );
}
