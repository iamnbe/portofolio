"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { closeProject, openProject } from "@/lib/morph";

type Props = { slug: string; cover: string | null; className?: string; children: ReactNode };

/** Klik biasa memakai transisi. Ctrl+klik, klik tengah, dan sebagainya tetap ditangani browser. */
const isPlainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function OpenProject({ slug, cover, className, children }: Props) {
  const router = useRouter();
  const href = `/projects/${slug}`;
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        void openProject(href, cover, router.push);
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
