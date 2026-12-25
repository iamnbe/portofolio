import { MathUtils, Vector3 } from "three";
import type { Plot } from "./model";

const FLIP_SECONDS = 1.05;
const WAVE_SPEED = 30;
const ease = (n: number) => { const t = MathUtils.clamp(n, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

type State = { lift: number; speed: number; want: number; from: number; to: number; start: number; angle: number; ox: number; oz: number };

/** Gerak tiap petak: diangkat, dibalik ke sisi 0/1, dan dilewati gelombang. */
export function makeTiles(plots: Plot[]) {
  const states = new Map<string, State>(plots.map((p) => [p.id, { lift: 0, speed: 0, want: 0, from: 0, to: 0, start: -99, angle: 0, ox: 0, oz: 0 }]));
  const waves: { x: number; z: number; start: number; power: number }[] = [];
  let now = 0;

  const flip = (id: string, to: number, start: number) => {
    const s = states.get(id)!;
    if (s.to === to) return;
    s.from = s.angle / Math.PI;
    s.to = to;
    s.start = start;
  };

  return {
    /** Tinggi angkat yang dituju untuk satu petak. Yang lain turun kembali. */
    raise(heights: Record<string, number>) {
      for (const [id, s] of states) s.want = heights[id] ?? 0;
    },
    flipAll(to: 0 | 1, x = 0, z = 0, gap = 0.035) {
      for (const p of plots) flip(p.id, to, now + Math.hypot(p.x - x, p.z - z) * gap);
    },
    flipOne: (id: string, to: 0 | 1) => flip(id, to, now),
    /** Langsung ke keadaan akhir, tanpa animasi. */
    set(to: 0 | 1) {
      for (const s of states.values()) Object.assign(s, { from: to, to, start: -99, angle: to * Math.PI });
    },
    /** Mengacak tempat semua petak. Mereka pulang sendiri saat dibalik berikutnya. */
    scramble() {
      plots.forEach((p, i) => {
        const q = plots[(i * 7 + 9) % plots.length];
        Object.assign(states.get(p.id)!, { ox: q.x - p.x, oz: q.z - p.z });
      });
    },
    wave(x: number, z: number, power = 1) {
      waves.push({ x, z, start: now, power });
      if (waves.length > 5) waves.shift();
    },
    busy: () => waves.length > 0 || [...states.values()].some((s) => Math.abs(s.want - s.lift) > 0.01 || now - s.start < FLIP_SECONDS + 2),
    settle() {
      for (const s of states.values()) { s.lift = s.want; s.speed = 0; s.start = -99; s.angle = s.to * Math.PI; s.ox = s.oz = 0; }
      waves.length = 0;
    },
    liftOf: (id: string) => states.get(id)?.lift ?? 0,
    update(t: number, dt: number) {
      now = t;
      while (waves.length && t - waves[0].start > 4) waves.shift();
      for (const p of plots) {
        const s = states.get(p.id)!;
        // Pegas teredam
        const step = Math.min(dt, 0.033);
        s.speed += ((s.want - s.lift) * 46 - s.speed * 11.5) * step;
        s.lift += s.speed * step;
        const f = (t - s.start) / FLIP_SECONDS;
        let hop = 0;
        let away = s.ox || s.oz ? 1 : 0;
        if (f < 1) {
          const k = ease(f);
          away *= f > 0 ? 1 - k : 1;
          s.angle = MathUtils.lerp(s.from, s.to, k) * Math.PI;
          hop = Math.sin(Math.PI * MathUtils.clamp(f, 0, 1)) * 5.5;
        } else {
          s.angle = s.to * Math.PI;
          if (s.start > 0) s.ox = s.oz = away = 0;
        }
        let y = 0;
        let tx = 0;
        let tz = 0;
        for (const w of waves) {
          const dx = p.x - w.x;
          const dz = p.z - w.z;
          const d = Math.hypot(dx, dz);
          const l = (t - w.start - d / WAVE_SPEED) / 0.95;
          if (l <= 0 || l >= 1) continue;
          const a = w.power * Math.exp(-d * 0.022);
          y += Math.sin(l * Math.PI) * 2.1 * a;
          const lean = Math.sin(l * Math.PI * 2) * 0.1 * a;
          if (d > 0.1) { tx += (dz / d) * lean; tz -= (dx / d) * lean; }
        }
        p.tile.position.set(p.x + s.ox * away, p.rest - 0.5 + s.lift + hop + y, p.z + s.oz * away);
        p.tile.rotation.set(s.angle + tx, 0, tz);
      }
    },
    /** Titik di atas permukaan petak, ikut naik bersama petaknya. */
    above(id: string, height: number, out: Vector3) {
      const p = plots.find((q) => q.id === id)!;
      return out.set(p.x, p.rest + (states.get(id)?.lift ?? 0) + height, p.z);
    },
  };
}
export type Tiles = ReturnType<typeof makeTiles>;
