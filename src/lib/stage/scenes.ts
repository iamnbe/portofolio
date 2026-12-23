import { career } from "@/content/site";

/**
 * Sudut pandang kamera 3D di tiap perhentian scroll.
 * Mengubah angka di sini cukup untuk menyetel arah, jarak, dan tebal embun.
 */

/** Nomor mulai dari 1. Proyek ketujuh dan seterusnya mengulang sudut pandang dari awal, begitu juga pengalaman kelima. */
export type SceneName = "hero" | "about" | `project-${number}` | "gallery" | `career-${number}` | "skills" | "contact";

type Hex = `#${string}`;

type Scene = {
  /** Arah pandang mengelilingi kamera, dalam derajat. Buat nilainya berdekatan dengan perhentian sebelumnya supaya kamera tidak berputar jauh. */
  azimuth: number;
  elevation: number;
  distance: number;
  /** Titik yang dilihat. */
  target: [x: number, y: number, z: number];
  /** Geseran kamera di layar: positif ke kanan, negatif ke kiri. */
  shift: number;
  fog: number;
  /** Filter lensa: 0 tersembunyi, 1 terlihat. */
  filters: number;
  /** 0 filter bertumpuk di depan lensa, 1 menyebar. */
  spread: number;
  from: Hex;
  to: Hex;
  mist: Hex;
  text: "dark" | "light";
};

const scenes = {
  hero: { azimuth: 17, elevation: 5, distance: 20.5, target: [0, 2.75, -0.8], shift: 0.2, fog: 0.4, filters: 0, spread: 0, from: "#d6d7d8", to: "#9fa3a6", mist: "#e6e7e8", text: "dark" },
  about: { azimuth: -42, elevation: 20, distance: 8, target: [0, 0.1, 0.5], shift: -0.215, fog: 0.4, filters: 0, spread: 0, from: "#c6c8ca", to: "#8d9295", mist: "#dcdedf", text: "dark" },
  "project-1": { azimuth: -168, elevation: 6, distance: 7.8, target: [-0.1, -0.05, -0.5], shift: 0.215, fog: 0.16, filters: 0, spread: 0, from: "#1b1c1e", to: "#3a3d40", mist: "#7f8386", text: "light" },
  "project-2": { azimuth: -173, elevation: 3, distance: 7.4, target: [-0.1, -0.05, -0.5], shift: -0.18, fog: 0.16, filters: 0, spread: 0, from: "#161719", to: "#46494c", mist: "#83878a", text: "light" },
  "project-3": { azimuth: -178, elevation: 4, distance: 7.4, target: [-0.1, -0.05, -0.5], shift: 0.215, fog: 0.16, filters: 0, spread: 0, from: "#202224", to: "#363a3c", mist: "#7b8083", text: "light" },
  "project-4": { azimuth: -183, elevation: 3, distance: 7.4, target: [-0.1, -0.05, -0.5], shift: -0.18, fog: 0.16, filters: 0, spread: 0, from: "#191a1c", to: "#4a4d50", mist: "#878b8e", text: "light" },
  "project-5": { azimuth: -188, elevation: 3, distance: 7.4, target: [-0.1, -0.05, -0.5], shift: 0.215, fog: 0.16, filters: 0, spread: 0, from: "#1d1e20", to: "#3e4144", mist: "#7d8285", text: "light" },
  "project-6": { azimuth: -193, elevation: 6, distance: 7.8, target: [-0.1, -0.05, -0.5], shift: -0.18, fog: 0.16, filters: 0, spread: 0, from: "#17181a", to: "#45484b", mist: "#82868a", text: "light" },
  gallery: { azimuth: -354, elevation: 4, distance: 6.4, target: [0, 0, 1.5], shift: 0.215, fog: 0.95, filters: 1, spread: 1, from: "#131416", to: "#3c4043", mist: "#777c80", text: "light" },
  "career-1": { azimuth: -352, elevation: 47, distance: 3.9, target: [0, 0.85, 0.95], shift: -0.27, fog: 0.2, filters: 0, spread: 1, from: "#1e1f21", to: "#45484a", mist: "#84888b", text: "light" },
  "career-2": { azimuth: -354, elevation: 46, distance: 3.7, target: [0, 0.85, 0.95], shift: 0.27, fog: 0.2, filters: 0, spread: 1, from: "#17181a", to: "#3a3e41", mist: "#7d8285", text: "light" },
  "career-3": { azimuth: -364, elevation: 46, distance: 3.7, target: [0, 0.85, 0.95], shift: -0.27, fog: 0.2, filters: 0, spread: 1, from: "#1c1d1f", to: "#4a4d4f", mist: "#868a8d", text: "light" },
  "career-4": { azimuth: -368, elevation: 47, distance: 3.9, target: [0, 0.85, 0.95], shift: 0.27, fog: 0.2, filters: 0, spread: 1, from: "#151618", to: "#3e4245", mist: "#7e8386", text: "light" },
  skills: { azimuth: -338, elevation: 9, distance: 8, target: [0, 0, 0.2], shift: -0.215, fog: 0.2, filters: 0, spread: 0, from: "#1a1b1d", to: "#474a4d", mist: "#82868a", text: "light" },
  contact: { azimuth: -322, elevation: 38, distance: 5.4, target: [1.2, 0.75, 0.1], shift: 0.3, fog: 0.6, filters: 0, spread: 0, from: "#cfd1d2", to: "#979c9f", mist: "#e2e3e4", text: "dark" },
} satisfies Partial<Record<SceneName, Scene>>;

const count = (kind: string) => Object.keys(scenes).filter((key) => key.startsWith(`${kind}-`)).length;

/** Jarak antartahun di ring lensa, sebagai bagian dari satu putaran. */
export const YEAR_STEP = 0.07;
const years = career.map((job) => job.year);
export const FIRST_YEAR = Math.min(...years);
export const LAST_YEAR = Math.max(...years);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Semua nilai satu perhentian dalam satu deret angka, supaya dua perhentian mudah dicampur. */
export function frameOf(name: SceneName): number[] {
  const [kind, number] = name.split("-");
  const key = number ? `${kind}-${((Number(number) - 1) % count(kind)) + 1}` : kind;
  const s: Scene = scenes[key as keyof typeof scenes];
  /** Tahun yang menghadap ke atas di ring lensa. */
  const year = kind === "career" ? career[Number(number) - 1].year : kind === "skills" || kind === "contact" ? LAST_YEAR : FIRST_YEAR;
  const ring = (year - FIRST_YEAR + 1) * YEAR_STEP * Math.PI * 2;
  return [s.azimuth, s.elevation, s.distance, ...s.target, s.shift, ring, s.fog, s.filters, s.spread, ...rgb(s.from), ...rgb(s.to), ...rgb(s.mist), s.text === "light" ? 1 : 0];
}
