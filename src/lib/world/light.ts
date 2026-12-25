import { Color, MathUtils, Vector3 } from "three";

/**
 * Cahaya menurut jam, 0 sampai 24. Warna langit yang sama dipakai oleh 3D dan oleh halaman,
 * jadi teks, latar, dan model selalu satu suasana. Fajar dan senja sengaja berganti cepat di sekitar 5.55 dan 18.05,
 * saat warna teksnya berbalik, supaya teks tetap mudah dibaca.
 */
type Key = { h: number; top: string; low: string; sun: string; power: number; sky: string; ground: string; lamp: number };

const KEYS: Key[] = [
  { h: 0, top: "#0e2430", low: "#1d434a", sun: "#a9cbe8", power: 0.34, sky: "#3b5f72", ground: "#1c3338", lamp: 1 },
  { h: 4.8, top: "#142c3b", low: "#33505d", sun: "#a9cbe8", power: 0.3, sky: "#44687c", ground: "#22383e", lamp: 1 },
  { h: 5.4, top: "#263f52", low: "#525b70", sun: "#d5b3bd", power: 0.4, sky: "#5c7a92", ground: "#3f4e5b", lamp: 0.95 },
  { h: 5.7, top: "#96afc1", low: "#eec7ba", sun: "#ffb48c", power: 0.85, sky: "#a2b7cb", ground: "#8a7e82", lamp: 0.6 },
  { h: 6, top: "#8fa9bd", low: "#eec7ba", sun: "#ffb48c", power: 0.95, sky: "#a9bdd0", ground: "#8e8184", lamp: 0.5 },
  { h: 7.5, top: "#bfd5da", low: "#f1ddcd", sun: "#ffd9b4", power: 1.35, sky: "#c4d6e0", ground: "#b6a896", lamp: 0 },
  { h: 10, top: "#c9dedb", low: "#e4ebdf", sun: "#fff0d9", power: 1.42, sky: "#cddfe4", ground: "#bdbca8", lamp: 0 },
  { h: 14, top: "#c6dcd8", low: "#e3eadd", sun: "#fff4e2", power: 1.42, sky: "#cde0e4", ground: "#bdbca8", lamp: 0 },
  { h: 16.4, top: "#cfd8c8", low: "#f0dfc4", sun: "#ffdca8", power: 1.4, sky: "#c9d6d6", ground: "#c0ab8b", lamp: 0 },
  { h: 17.6, top: "#a9aebb", low: "#f0c3a2", sun: "#ffab73", power: 1.2, sky: "#b3b8c8", ground: "#a88a78", lamp: 0.3 },
  { h: 17.9, top: "#a3a9ba", low: "#f0bb9a", sun: "#ff9f6c", power: 1.02, sky: "#a6adc1", ground: "#9a7d72", lamp: 0.5 },
  { h: 18.2, top: "#44546e", low: "#874f60", sun: "#ff9068", power: 0.74, sky: "#7f8ca8", ground: "#70606a", lamp: 0.8 },
  { h: 18.6, top: "#384a63", low: "#7c485d", sun: "#ff8a66", power: 0.62, sky: "#75839f", ground: "#665762", lamp: 0.88 },
  { h: 19.3, top: "#1d3a4c", low: "#44506a", sun: "#a9c4ea", power: 0.3, sky: "#4c6884", ground: "#2c3d48", lamp: 1 },
  { h: 21, top: "#0e2430", low: "#1d434a", sun: "#a9cbe8", power: 0.34, sky: "#3b5f72", ground: "#1c3338", lamp: 1 },
  { h: 24, top: "#0e2430", low: "#1d434a", sun: "#a9cbe8", power: 0.34, sky: "#3b5f72", ground: "#1c3338", lamp: 1 },
];

export type Light = {
  hour: number;
  top: Color;
  low: Color;
  sun: Color;
  sky: Color;
  ground: Color;
  /** 0 siang, 1 malam: seterang apa jendela dan lampu menyala. */
  lamp: number;
  /** Benar kalau latarnya gelap sehingga teks harus terang. */
  dark: boolean;
  direction: Vector3;
};

export const makeLight = (): Light => ({ hour: 12, top: new Color(), low: new Color(), sun: new Color(), sky: new Color(), ground: new Color(), lamp: 0, dark: false, direction: new Vector3(0, 1, 0) });

/** Kekuatan matahari dan langit, supaya gading di bawah terik tetap punya warna. */
const SUN = 0.5;
const SKY = 0.6;

const parsed = KEYS.map((k) => ({ ...k, top: new Color(k.top), low: new Color(k.low), sun: new Color(k.sun), sky: new Color(k.sky), ground: new Color(k.ground) }));

export function lightAt(hourAny: number, out: Light): Light {
  const hour = ((hourAny % 24) + 24) % 24;
  let i = 0;
  while (i < parsed.length - 2 && hour > parsed[i + 1].h) i++;
  const [a, b] = [parsed[i], parsed[i + 1]];
  const t = MathUtils.smoothstep(hour, a.h, b.h);
  out.hour = hour;
  out.top.lerpColors(a.top, b.top, t);
  out.low.lerpColors(a.low, b.low, t);
  out.sun.lerpColors(a.sun, b.sun, t).multiplyScalar(MathUtils.lerp(a.power, b.power, t) * SUN);
  out.sky.lerpColors(a.sky, b.sky, t).multiplyScalar(SKY);
  out.ground.lerpColors(a.ground, b.ground, t).multiplyScalar(SKY);
  out.lamp = MathUtils.lerp(a.lamp, b.lamp, t);
  out.dark = hour > 18.05 || hour < 5.55;
  // Matahari terbit dari kanan, lewat di atas, terbenam di kiri. Malam hari bulan menempuh jalan yang sama.
  const day = hour >= 5.6 && hour < 18.6;
  const p = day ? (hour - 5.6) / 13 : (((hour - 18.6 + 24) % 24) / 11) * 0.7 + 0.15;
  const angle = Math.PI * MathUtils.lerp(0.06, 0.94, p);
  out.direction.set(Math.cos(angle), Math.sin(angle) * 0.92 + 0.12, 0.42 + Math.sin(angle) * 0.2).normalize();
  return out;
}
