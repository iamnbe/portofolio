"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Judul yang menajam dari buram saat pertama kali terlihat. */
export function Reveal({ className = "", children }: { className?: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const element = heading.current!;
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.classList.add("soft");
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.remove("soft");
        watcher.disconnect();
      },
      { threshold: 0.2 },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);
  return (
    <h2 ref={heading} className={`big ${className}`}>
      {children}
    </h2>
  );
}
