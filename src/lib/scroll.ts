import { SPAN } from "./bits";
import { prefersStill } from "./go";

/**
 * Satu tempat berhenti di halaman. Di antara `from` dan `to` pandangannya diam: kamera dan teksnya tidak berubah,
 * jadi saat meluncur jarak itu dilompati dan pesawatnya langsung berangkat begitu tombolnya ditekan.
 */
type Place = { top: number; from: number; to: number; pinned: boolean };

const parts = () => [...document.querySelectorAll<HTMLElement>("[data-part]")];
const limit = () => document.documentElement.scrollHeight - innerHeight;
const flat = () => document.documentElement.dataset.stage === "off";

function placesOf(el: HTMLElement): Place[] {
  const vh = innerHeight;
  const max = limit();
  const stop = (y: number): Place => { const top = Math.round(Math.max(0, Math.min(y, max))); return { top, from: top, to: top, pinned: false }; };
  /** Isi yang lebih panjang dari layar dibagi menjadi beberapa layar yang saling menyambung. */
  const pages = (first: number, last: number) => {
    const n = last - first < vh * 0.06 ? 0 : Math.ceil((last - first) / (vh * 0.8));
    return Array.from({ length: n + 1 }, (_, i) => stop(first + ((last - first) * i) / (n || 1)));
  };
  const box = el.getBoundingClientRect();
  const top = box.top + scrollY;
  const bottom = box.bottom + scrollY;

  // Tanpa 3D: tiap proyek dan tiap tempat berhenti di tengah layar
  if (flat()) {
    const items = el.dataset.part === "deck" ? [...el.querySelectorAll("li")] : [];
    if (items.length) return items.map((li) => { const r = li.getBoundingClientRect(); return stop(r.top + scrollY + (r.height - vh) / 2); });
    return box.height > vh * 1.1 ? pages(top, bottom - vh) : [stop(top + (box.height - vh) / 2)];
  }
  // Daftar tempat dan keahlian dimulai dari judulnya. Di HP di atasnya disisakan tempat untuk papan.
  const body = el.querySelector(".index-body, .about-body");
  if (body) {
    const above = matchMedia("(max-aspect-ratio: 43/50)").matches ? 0.46 : 0.15;
    const r = body.getBoundingClientRect();
    return pages(r.top + scrollY - vh * above, r.bottom + scrollY - vh * 0.86);
  }
  const middle = stop(top + Math.max(0, box.height - vh) / 2);
  return [{ ...middle, from: Math.min(middle.top, Math.max(0, top - vh * (0.5 - SPAN))), to: Math.max(middle.top, Math.min(max, bottom - vh * (0.5 + SPAN))), pinned: true }];
}

/* ---------- Luncuran ---------- */

let ride = 0;
let goal: number | null = null;
const halt = () => { ride++; goal = null; };
const put = (top: number) => scrollTo({ top, behavior: "instant" });

function glide(to: Place, all: Place[]) {
  const here = all.find((p) => scrollY >= p.from - 1 && scrollY <= p.to + 1);
  halt();
  if (here?.top === to.top) return put(to.top);
  // Tempat yang jauh didatangi langsung. Kameranya yang terbang ke sana, bukan halamannya yang tergulir panjang.
  if (prefersStill() || Math.abs(to.top - scrollY) > innerHeight * 4) return put(to.top);
  const down = to.top > scrollY;
  const start = here ? (down ? here.to : here.from) : scrollY;
  const end = down ? to.from : to.to;
  const seconds = Math.max(0.65, Math.min(2, (Math.abs(end - start) / innerHeight) * 1.3));
  // Kameranya sudah punya percepatan sendiri, jadi antara dua petak gulirannya nyaris rata
  const soft = here?.pinned && to.pinned ? 0.35 : 1;
  const id = ride;
  let began = 0;
  goal = to.top;
  const step = (now: number) => {
    if (id !== ride) return;
    began ||= now;
    const p = Math.min(1, (now - began) / 1000 / seconds);
    if (p === 1) { goal = null; return put(to.top); }
    put(start + (end - start) * (p + (p * p * (3 - 2 * p) - p) * soft));
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (typeof window !== "undefined") {
  // Begitu pengunjung menggulir sendiri, luncurannya mengalah
  const yields = (e: Event) => { if (goal !== null && !(e.target as Element | null)?.closest?.(".arrows")) halt(); };
  for (const type of ["wheel", "touchstart", "keydown"]) addEventListener(type, yields, { passive: true });
}

/** Meluncur ke satu bagian. `part` adalah isi data-part, misalnya "stop:12". Dengan `now`, langsung tanpa gerakan. */
export function goTo(part: string, now = false) {
  const el = document.querySelector<HTMLElement>(`[data-part="${part}"]`);
  if (!el) return false;
  const [first] = placesOf(el);
  if (now) { halt(); put(first.top); }
  else glide(first, parts().flatMap(placesOf));
  return true;
}

/** Pindah satu tempat berhenti ke atas (-1) atau ke bawah (1). */
export function step(direction: 1 | -1) {
  const all = parts().flatMap(placesOf);
  if (!all.length) return;
  const at = goal ?? scrollY;
  const gap = (p: Place) => Math.max(0, p.from - at, at - p.to);
  const near = all.reduce((best, p, i) => (gap(p) < gap(all[best]) ? i : best), 0);
  // Di antara dua tempat, tujuannya tempat terdekat di arah itu. Selain itu tempat sesudahnya.
  const to = gap(all[near]) < innerHeight * 0.12 ? all[near + direction] : direction > 0 ? all.find((p) => p.from > at) : all.findLast((p) => p.to < at);
  if (to) glide(to, all);
}

/** Apakah halamannya sedang di ujung atas atau ujung bawah. */
export const edges = () => ({ first: scrollY < innerHeight * 0.25, last: limit() - scrollY < innerHeight * 0.45 });
