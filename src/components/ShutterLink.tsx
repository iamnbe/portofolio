"use client";

import type { ReactNode } from "react";
import { stage } from "@/lib/stage/current";

/** Tautan kontak utama. Saat ditekan, tombol rana pada kamera 3D ikut turun. */
export function ShutterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="button" onClick={() => stage.current?.pressShutter()}>
      {children}
    </a>
  );
}
