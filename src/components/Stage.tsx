"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Mark } from "@/components/Mark";
import { me, nextPlot, places, projects } from "@/content/site";
import { cardShots, placeOf } from "@/lib/bits";
import { prefersStill } from "@/lib/go";
import { addFound, get, loadFound, say, set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";
import { canRender3D } from "@/lib/world/support";

const shot = (slug: string, file?: string) => (file ? `/projects/${slug}/${file}` : null);
const small = (src: string | null, w: number) => src && `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/**
 * Kanvas 3D, langit, layar pemuat, dan balon ucapan. Dipasang di layout, jadi dunianya tidak dibuat ulang
 * saat kembali dari halaman proyek.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bubbles = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const home = usePathname() === "/";
  const router = useRouter();
  const stage = useStore((s) => s.stage);
  const part = useStore((s) => s.part);

  useEffect(() => {
    loadFound();
    if (!canRender3D()) return set({ stage: "off" });
    let gone = false;
    (async () => {
      const { createWorld } = await import("@/lib/world/engine");
      const made = await createWorld({
        canvas: canvas.current!,
        sky: sky.current!,
        scrim: scrim.current!,
        veil: veil.current!,
        bubbles: [...bubbles.current!.children] as HTMLElement[],
        stops: places.map(({ n, hour, chatter }) => ({ n, hour, chatter })),
        next: nextPlot,
        cards: projects.map((p) => ({ title: p.title, cover: small(shot(p.slug, cardShots(p).wide?.file), 1200), phone: small(shot(p.slug, cardShots(p).phone?.file), 640), art: p.art ? `/places/${p.art}.webp` : null })),
        screens: ["home", "timeline", "about"].map((f) => small(`/projects/mentoring-umn/${f}.webp`, 828)!),
        me: { sides: small("/me/sides.webp", Math.min(innerWidth, innerHeight) < 620 ? 1920 : 3840)!, poster: `/me/${me.film.poster}`, video: `/me/${me.film.file}`, pilot: me.pilot, chatter: me.chatter },
        still: prefersStill(),
        onPart: (n) => set({ part: n }),
        onOpen: () => document.documentElement.setAttribute("data-open", ""),
        onSection: (section) => {
          const n = section.startsWith("stop:") ? +section.slice(5) : 0;
          const { seen } = get();
          set({ section, seen: n && !seen.includes(n) ? [...seen, n] : seen });
        },
        onHour: (hour, dark, top) => {
          set({ hour, dark });
          document.querySelector('meta[name="theme-color"]')?.setAttribute("content", top);
          document.documentElement.toggleAttribute("data-dark", dark);
        },
        onSecret: (n) => {
          addFound(n);
          const place = placeOf(n);
          // Kartu posnya sendiri sudah jadi kabar, jadi tidak perlu pesan tambahan
          if (n === 7) return void import("@/lib/postcard").then((m) => m.takePostcard());
          if (n === 2) void import("@/lib/radio").then((m) => m.toggleRadio());
          say(place.found);
        },
        onCard: (card) => set({ card }),
        onSide: (side) => {
          const { sides } = get();
          if (sides.includes(side)) return;
          set({ sides: [...sides, side] });
          if (sides.length === 2) say(me.found);
        },
        onFilm: (paused) => set({ paused }),
        onOpenCard: (i) => setTimeout(() => router.push(`/projects/${projects[i].slug}`), 520),
        onPick: (n) => set({ open: n }),
        onFlight: (info) => dispatchEvent(new CustomEvent("flight", { detail: info })),
      });
      if (gone) return made.stop();
      world.current = made;
      set({ part: 1 });
      made.watch([...document.querySelectorAll<HTMLElement>("[data-part]")].map((el) => ({ key: el.dataset.part!, el })));
      made.start(grid.current?.getBoundingClientRect() ?? null);
      void import("@/lib/console").then((m) => m.greet(made));
      // Diunduh duluan, supaya suaranya masih dianggap jawaban atas ketukan saat radionya dinyalakan
      void import("@/lib/radio");
      void import("@/lib/postcard");
      // Satu bingkai dulu, supaya papan 3D sudah ada tepat di balik angka-angka pemuat
      requestAnimationFrame(() => requestAnimationFrame(() => set({ stage: "on" })));
    })().catch((error) => {
      console.error(error);
      set({ stage: "off" });
    });
    return () => {
      gone = true;
      world.current?.stop();
      world.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.dataset.stage = stage;
  }, [stage]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-home", home);
    if (stage !== "on") return;
    if (home) world.current?.resume();
    else world.current?.stop();
  }, [home, stage]);

  return (
    <>
      <div ref={sky} className="sky" aria-hidden="true" />
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div ref={scrim} className="scrim" aria-hidden="true" />
      <div ref={veil} className="veil" aria-hidden="true" />
      <div ref={bubbles} className="bubbles" aria-hidden="true">
        <p data-on="0" />
        <p data-on="0" />
      </div>
      <div className="loader" role="status" aria-label="Loading the board">
        <div ref={grid} className="loader-grid" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${-((i * 7) % 11) * 0.21}s` }} data-ready={part * 25 > i || undefined} />
          ))}
        </div>
        <p aria-hidden="true">{Math.round(part * 100)}</p>
        <span className="sr-only">
          <Mark />
        </span>
      </div>
    </>
  );
}
