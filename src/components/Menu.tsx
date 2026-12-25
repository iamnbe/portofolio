"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icons";
import { Sheet } from "@/components/Sheet";
import { contact, places, projects } from "@/content/site";
import { anchor } from "@/lib/bits";
import { setSun, startFlight } from "@/lib/go";
import { goTo } from "@/lib/scroll";
import { get, set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** `find` berisi kata lain yang ikut dicari, tapi tidak ditampilkan. */
type Item = { icon: IconName; text: string; side?: string; find?: string; run: () => void };

/** Menu sekaligus pencarian cepat. Dibuka dengan tombol Menu, Ctrl+K, atau garis miring. */
export function Menu() {
  const open = useStore((s) => s.menu);
  const stage = useStore((s) => s.stage);
  const dark = useStore((s) => s.dark);
  const sound = useStore((s) => s.sound);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const close = () => set({ menu: false });

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.matches?.("input, textarea");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        set({ menu: !get().menu });
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setAt(0);
    // Di HP papan ketik tidak langsung dibuka supaya isinya terlihat
    if (matchMedia("(pointer: fine)").matches) input.current?.focus();
  }, [open]);

  const groups = useMemo(() => {
    const go = (part: string) => () => {
      close();
      requestAnimationFrame(() => { if (!goTo(part)) router.push(`/#${anchor(part)}`); });
    };
    const visit = (url: string) => () => { close(); window.open(url, "_blank", "noopener"); };
    const act = (fn: () => void) => () => { close(); fn(); };
    const all: { name: string; items: Item[] }[] = [
      {
        name: "Go to",
        items: [
          { icon: "person", text: "About me", find: "nathan profile photo portrait video cv who", run: go("me") },
          { icon: "card", text: "Projects", run: go("deck") },
          { icon: "plane", text: "Experience route", run: go("route") },
          { icon: "list", text: "Every place, on one page", run: go("index") },
          { icon: "grid", text: "Skills", run: go("about") },
          { icon: "chat", text: "Contact", run: go("contact") },
        ],
      },
    ];
    if (stage === "on") all.push({
      name: "Play",
      items: [
        { icon: "plane", text: "Take the controls", side: "Fly the plane yourself", run: act(() => { if (location.pathname !== "/") router.push("/"); startFlight(); }) },
        { icon: "photo", text: "Take a postcard", side: "Save this view", run: act(() => void import("@/lib/postcard").then((m) => m.takePostcard())) },
        { icon: dark ? "sun" : "moon", text: dark ? "Make it day" : "Make it night", run: act(() => setSun(dark ? 10 : 20.5)) },
        { icon: "radio", text: sound ? "Turn the radio off" : "Turn the radio on", run: act(() => void import("@/lib/radio").then((m) => m.toggleRadio())) },
        { icon: "dice", text: "Surprise me", side: "Fly to a random place", run: go(`stop:${places[Math.floor(Math.random() * places.length)].n}`) },
      ],
    });
    all.push(
      { name: "Projects", items: projects.map((p) => ({ icon: "card", text: p.title, side: p.year ?? "", find: `code ${p.tech.join(" ")} ${p.summary}`, run: () => { close(); router.push(`/projects/${p.slug}`); } })) },
      { name: "Places", items: places.map((p) => ({ icon: "pin", text: p.role, side: p.org, find: `${p.kind} ${p.period} ${p.years} ${p.full ?? ""} ${p.tools?.join(" ") ?? ""} ${p.line}`, run: go(`stop:${p.n}`) })) },
      {
        name: "Contact",
        items: [
          { icon: "chat", text: "WhatsApp", run: visit(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(contact.message)}`) },
          { icon: "mail", text: contact.email, run: () => { close(); location.href = `mailto:${contact.email}`; } },
          { icon: "out", text: "LinkedIn", run: visit(contact.linkedin) },
          { icon: "out", text: "Instagram", run: visit(`https://www.instagram.com/${contact.instagram}/`) },
          ...(contact.github ? [{ icon: "out" as const, text: "GitHub", run: visit(contact.github) }] : []),
          ...(contact.cv ? [{ icon: "down" as const, text: "Download CV", run: visit(contact.cv) }] : []),
        ],
      },
    );
    const q = query.trim().toLowerCase();
    return all.map((g) => ({ ...g, items: q ? g.items.filter((i) => `${i.text} ${i.side ?? ""} ${i.find ?? ""} ${g.name}`.toLowerCase().includes(q)) : g.items })).filter((g) => g.items.length);
  }, [query, stage, dark, sound, router]);
  const flat = groups.flatMap((g) => g.items);
  const pick = Math.min(at, flat.length - 1);

  return (
    <Sheet open={open} onClose={close} className="menu" label="Menu">
      <label className="menu-search">
        <Icon name="search" />
        <span className="sr-only">Search the site</span>
        <input
          ref={input}
          type="search"
          value={query}
          placeholder="Search places, projects, actions"
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const n = (pick + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length;
              setAt(n);
              list.current?.querySelectorAll("button")[n]?.scrollIntoView({ block: "nearest" });
            }
            if (e.key === "Enter") {
              e.preventDefault();
              flat[pick]?.run();
            }
          }}
        />
      </label>
      <div ref={list} className="menu-list" data-scroll>
        {groups.map((g) => (
          <section key={g.name}>
            <h2>{g.name}</h2>
            {g.items.map((item) => (
              <button key={item.text + item.side} type="button" data-at={flat[pick] === item || undefined} onClick={item.run}>
                <Icon name={item.icon} />
                <span>{item.text}</span>
                {item.side && <small>{item.side}</small>}
              </button>
            ))}
          </section>
        ))}
        {!flat.length && <p className="menu-none">Nothing matches. Try “code”, “camera”, or “2023”.</p>}
      </div>
    </Sheet>
  );
}
