"use client";

import { useEffect } from "react";
import { goTo } from "@/lib/scroll";
import { useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** Memberi tahu dunia 3D di mana letak tiap bagian halaman, dan mendarat di bagian yang diminta alamatnya. */
export function Parts() {
  const stage = useStore((s) => s.stage);
  useEffect(() => {
    if (stage === "loading") return;
    const list = [...document.querySelectorAll<HTMLElement>("[data-part]")];
    const land = () => {
      const part = list.find((el) => el.id && `#${el.id}` === location.hash)?.dataset.part;
      if (part && part !== "hero") goTo(part, true);
    };
    land();
    addEventListener("hashchange", land);
    const board = world.current;
    board?.watch(list.map((el) => ({ key: el.dataset.part!, el })));
    const watcher = new ResizeObserver(() => board?.measure());
    if (board) for (const el of [document.body, ...list]) watcher.observe(el);
    return () => {
      removeEventListener("hashchange", land);
      watcher.disconnect();
    };
  }, [stage]);
  return null;
}
