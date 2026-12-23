"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { closeProject, openProject, rectOf } from "@/lib/morph";
import { stage } from "@/lib/stage/current";

type Props = { slug: string; cover: string | null; className?: string; children: ReactNode };

/** Klik biasa memakai transisi. Ctrl+klik, klik tengah, dan sebagainya tetap ditangani browser. */
const isPlainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** `from` adalah asal gambar yang membesar: kartu proyek, atau layar kamera 3D. */
export function OpenProject({ slug, cover, from, className, children }: Props & { from: "card" | "camera" }) {
  const router = useRouter();
  const href = `/projects/${slug}`;
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        const picture = document.getElementById(slug)?.querySelector("[data-picture]");
        const rect = from === "camera" ? stage.current?.screenRect() : picture && rectOf(picture);
        void openProject(href, cover, rect ?? null, router.push);
      }}
    >
      {children}
    </Link>
  );
}

export function CloseProject({ slug, cover, className, children }: Props) {
  const router = useRouter();
  return (
    <Link
      href={`/#${slug}`}
      className={className}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        void closeProject(slug, cover, router.push);
      }}
    >
      {children}
    </Link>
  );
}
