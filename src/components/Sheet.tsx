"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Icon } from "@/components/Icons";

type Props = { open: boolean; onClose: () => void; className: string; label: string; children: ReactNode };

/** Dialog bawaan browser: Escape, fokus, dan klik di luar sudah ditangani dengan benar. */
export function Sheet({ open, onClose, className, label, children }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (open && !el.open) {
      el.showModal();
      body.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);
  // Halaman di belakang tidak ikut tergulir. Bilah gulirnya tetap ada, jadi tata letak tidak bergeser.
  useEffect(() => {
    const el = box.current!;
    const hold = (e: Event) => {
      const scroller = (e.target as Element).closest?.("[data-scroll]");
      if (!scroller || scroller.scrollHeight <= scroller.clientHeight) e.preventDefault();
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
    };
  }, []);
  return (
    <dialog
      ref={box}
      className={`sheet ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div ref={body} className="sheet-body" tabIndex={-1} data-scroll>
        <button type="button" className="square sheet-close" aria-label="Close" onClick={() => box.current?.close()}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
