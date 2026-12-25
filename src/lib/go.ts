import { set } from "./store";
import { world } from "./world/current";

export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Meluncur ke satu bagian. `part` adalah isi data-part, misalnya "stop:12". */
export function goTo(part: string, now = false) {
  const el = document.querySelector<HTMLElement>(`[data-part="${part}"]`);
  if (!el) return false;
  const tall = el.offsetHeight > innerHeight * 1.05;
  // Berhenti di tengah bagian yang tinggi, supaya kameranya sudah tenang dan teksnya sudah tampil.
  // Daftar dan keahlian dimulai dari judulnya. Di HP di atasnya disisakan tempat untuk papan.
  const body = el.querySelector(".index-body, .about-body");
  const above = matchMedia("(max-aspect-ratio: 43/50)").matches ? 0.46 : 0.15;
  const top = (body ?? el).getBoundingClientRect().top + scrollY + (body ? innerHeight * -above : tall ? (el.offsetHeight - innerHeight) / 2 : 0);
  // Tempat yang jauh didatangi langsung. Kameranya yang terbang ke sana, bukan halamannya yang tergulir panjang.
  const far = Math.abs(top - scrollY) > innerHeight * 4;
  scrollTo({ top, behavior: now || far || prefersStill() ? "instant" : "smooth" });
  return true;
}

export const clockText = (hour: number) => {
  const m = Math.round(hour * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function setSun(hour: number | null) {
  world.current?.setHour(hour);
  set({ manual: hour !== null });
}

export function startFlight() {
  if (!world.current) return;
  set({ menu: false, open: null, flying: true });
  world.current.fly(true);
}
export function endFlight() {
  set({ flying: false });
  world.current?.fly(false);
}
