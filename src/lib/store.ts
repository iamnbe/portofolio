import { useSyncExternalStore } from "react";

/** Keadaan bersama antara dunia 3D dan halaman. */
export type State = {
  /** loading: sedang memuat, on: 3D tampil, off: perangkat tidak sanggup 3D. */
  stage: "loading" | "on" | "off";
  part: number;
  /** Bagian halaman yang sedang dilihat, misalnya "hero" atau "stop:12". */
  section: string;
  dark: boolean;
  /** Jam di papan, 0 sampai 24, dibulatkan ke lima menit. */
  hour: number;
  /** Benar kalau pengunjung menggeser matahari sendiri. */
  manual: boolean;
  /** Petak yang sudah dilewati dan rahasia yang sudah ditemukan, berisi nomor petak. */
  seen: number[];
  found: number[];
  card: number;
  /** Sisi papan foto yang sudah dilihat, dan apakah videonya dihentikan. */
  sides: number[];
  paused: boolean;
  flying: boolean;
  above: boolean;
  sound: boolean;
  menu: boolean;
  /** Nomor petak yang panel rinciannya terbuka. */
  open: number | null;
  /** Pesan singkat di bawah layar. */
  note: { text: string; key: number } | null;
  postcard: string | null;
};

let state: State = { stage: "loading", part: 0, section: "hero", dark: false, hour: 10, manual: false, seen: [], found: [], card: 0, sides: [], paused: false, flying: false, above: false, sound: false, menu: false, open: null, note: null, postcard: null };
const first = state;
const listeners = new Set<() => void>();

export const get = () => state;
export function set(change: Partial<State>) {
  if (Object.entries(change).every(([k, v]) => Object.is(state[k as keyof State], v))) return;
  state = { ...state, ...change };
  listeners.forEach((fn) => fn());
}
export const say = (text: string) => set({ note: { text, key: Date.now() } });
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
export const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state), () => pick(first));

const KEY = "plot-found";
/** Rahasia yang ditemukan diingat di browser ini saja. */
export function loadFound() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(list)) set({ found: list.filter((n) => Number.isInteger(n) && n > 0 && n < 14) });
  } catch {}
}
export function addFound(n: number) {
  if (state.found.includes(n)) return false;
  set({ found: [...state.found, n] });
  try { localStorage.setItem(KEY, JSON.stringify(state.found)); } catch {}
  return true;
}
