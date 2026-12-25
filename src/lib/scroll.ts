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
const upright = () => matchMedia("(max-aspect-ratio: 43/50)").matches;

/**
 * Titik mulai tiap layar untuk daftar yang lebih panjang dari layar: sesedikit mungkin layar, jaraknya serata mungkin,
 * dan selalu mulai dari baris yang utuh. `head` adalah tinggi kepala halaman, `room` tinggi yang terbaca di bawahnya.
 */
function split(first: number, rows: { top: number; bottom: number }[], head: number, room: number) {
  const end = Math.max(...rows.map((r) => r.bottom));
  const starts = [first, ...rows.map((r) => r.top - head).filter((y) => y > first + 8).sort((a, b) => a - b)];
  const cost = starts.map((_, i) => (i ? Infinity : 0));
  const before: (number | undefined)[] = [];
  let last = -1;
  starts.forEach((a, i) => {
    if (cost[i] === Infinity) return;
    const sees = a + head + room + 1;
    if (sees >= end) { if (last < 0 || cost[i] < cost[last]) last = i; return; }
    // Layar berikutnya mulai paling lambat dari baris pertama yang di layar ini belum terlihat utuh
    const cut = Math.min(...rows.filter((r) => r.bottom > sees).map((r) => r.top)) - head;
    starts.forEach((b, j) => {
      const c = cost[i] + 1e9 + (b - a) ** 2;
      if (b > a + 1 && b <= cut + 1 && c < cost[j]) { cost[j] = c; before[j] = i; }
    });
  });
  const list: number[] = [];
  for (let i: number | undefined = last; i !== undefined && i >= 0; i = before[i]) list.unshift(starts[i]);
  return list;
}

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

  // Daftar tempat dan keahlian dimulai dari judulnya. Di HP di atasnya disisakan tempat untuk papan.
  const body = el.querySelector(".index-body, .about-body");
  if (body) {
    const head = upright() && body.matches(".index-body") ? 76 : 92;
    const room = vh - head - 8;
    const rows = [...body.querySelectorAll(":scope > h2, .chips, .places > li, .skills > div, .photo-part")]
      // Foto-fotonya tampil sekaligus dengan judulnya selama muat di satu layar
      .flatMap((row) => (row.matches(".photo-part") && row.getBoundingClientRect().height > room ? [...row.querySelectorAll(":scope > :not(.polaroids), .polaroids > *")] : [row]))
      .map((row) => row.getBoundingClientRect())
      .filter((r) => r.height)
      .map((r) => ({ top: r.top + scrollY, bottom: r.bottom + scrollY }));
    const first = flat() ? top : Math.min(body.getBoundingClientRect().top + scrollY - vh * (upright() ? 0.46 : 0.15), rows[0].top - head);
    const list = split(first, rows, head, room);
    // Barisnya lebih tinggi dari layar, misalnya di jendela yang sangat kecil: bagi rata saja
    if (!list.length) return pages(first, rows[rows.length - 1].bottom + 8 - vh);
    // Layar pertama yang hampir sama dengan layar kedua dilewati
    return (list.length > 1 && list[1] - list[0] < vh * 0.12 ? list.slice(1) : list).map(stop);
  }
  // Tanpa 3D: tiap proyek dan tiap tempat berhenti di tengah layar
  if (flat()) {
    const items = el.dataset.part === "deck" ? [...el.querySelectorAll("li")] : [];
    if (items.length) return items.map((li) => { const r = li.getBoundingClientRect(); return stop(r.top + scrollY + (r.height - vh) / 2); });
    return box.height > vh * 1.1 ? pages(top, bottom - vh) : [stop(top + (box.height - vh) / 2)];
  }
  const middle = stop(top + Math.max(0, box.height - vh) / 2);
  return [{ ...middle, from: Math.min(middle.top, Math.max(0, top - vh * (0.5 - SPAN))), to: Math.max(middle.top, Math.min(max, bottom - vh * (0.5 + SPAN))), pinned: true }];
}

/* ---------- Luncuran ---------- */

let ride = 0;
let goal: number | null = null;
/** Menghentikan luncuran di tempatnya sekarang. */
export const halt = () => { ride++; goal = null; };
export const gliding = () => goal !== null;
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

/** Benar selama gulirannya diatur oleh `pace.ts`, yang menentukan sendiri kapan luncurannya mengalah. */
let paced = false;
export const setPaced = (on: boolean) => { paced = on; };
if (typeof window !== "undefined") {
  // Begitu pengunjung menggulir sendiri, luncurannya mengalah
  const yields = (e: Event) => { if (!paced && goal !== null && !(e.target as Element | null)?.closest?.(".arrows")) halt(); };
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

export type Way = 1 | -1;

/** Tempat berhenti berikutnya ke arah itu, dihitung dari tujuan luncuran yang sedang berjalan. */
function nextPlace(way: Way, all: Place[]) {
  if (!all.length) return;
  const at = goal ?? scrollY;
  const gap = (p: Place) => Math.max(0, p.from - at, at - p.to);
  const near = all.reduce((best, p, i) => (gap(p) < gap(all[best]) ? i : best), 0);
  // Di antara dua tempat, tujuannya tempat terdekat di arah itu. Selain itu tempat sesudahnya.
  return gap(all[near]) < innerHeight * 0.12 ? all[near + way] : way > 0 ? all.find((p) => p.from > at) : all.findLast((p) => p.to < at);
}
export const hasNext = (way: Way) => !!nextPlace(way, parts().flatMap(placesOf));

/** Pindah satu tempat berhenti ke atas (-1) atau ke bawah (1). */
export function step(way: Way) {
  const all = parts().flatMap(placesOf);
  const to = nextPlace(way, all);
  if (to) glide(to, all);
}

/** Bagian yang sedang dilihat dan letaknya di dalam bagian itu (0 di layar pertamanya, 1 di layar terakhirnya). */
export type Spot = { el: HTMLElement; along: number };

export function spot() {
  const at = goal ?? scrollY;
  let near = Infinity;
  let best: Spot | null = null;
  for (const el of parts()) {
    const list = placesOf(el);
    list.forEach((p, i) => {
      const gap = Math.max(0, p.from - at, at - p.to);
      if (gap < near) { near = gap; best = { el, along: i / (list.length - 1 || 1) }; }
    });
  }
  return best as Spot | null;
}

/** Kembali ke sana tanpa gerakan, misalnya setelah HP-nya diputar. */
export function backTo({ el, along }: Spot) {
  const list = placesOf(el);
  const to = list[Math.round(along * (list.length - 1))];
  halt();
  if (scrollY < to.from - 1 || scrollY > to.to + 1) put(to.top);
}

/** Apakah halamannya sedang di ujung atas atau ujung bawah. */
export const edges = () => ({ first: scrollY < innerHeight * 0.25, last: limit() - scrollY < innerHeight * 0.45 });
