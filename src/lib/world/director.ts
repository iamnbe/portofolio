import { MathUtils, type PerspectiveCamera, Vector3 } from "three";

/** Kotak di layar, dalam pecahan 0 sampai 1: kiri, atas, kanan, bawah. */
type Box = [number, number, number, number];
export type Pose = {
  at: Vector3;
  /** Arah pandang mendatar dan ketinggian pandang, dalam derajat. */
  az: number;
  el: number;
  /** Lebar dan tinggi benda yang harus muat di dalam `box`. */
  w: number;
  h: number;
  box: Box;
  /** Jarak mulai dan akhir kabut, sebagai kelipatan jarak kamera. */
  haze: [number, number];
};

export const FOV = 22;
const TAN = Math.tan(MathUtils.degToRad(FOV / 2));

export type View = { at: Vector3; az: number; el: number; dist: number; sx: number; sy: number; near: number; far: number };
export const makeView = (): View => ({ at: new Vector3(), az: 0, el: 0, dist: 100, sx: 0, sy: 0, near: 1, far: 2 });

/** Menghitung jarak kamera supaya bendanya pas di kotaknya, berapa pun bentuk layarnya. */
export function solve(p: Pose, aspect: number, out: View): View {
  const [l, t, r, b] = p.box;
  out.at.copy(p.at);
  out.az = p.az;
  out.el = p.el;
  out.dist = Math.max(p.h / (2 * TAN * (b - t)), p.w / (2 * TAN * aspect * (r - l)));
  out.sx = (l + r) / 2 - 0.5;
  out.sy = (t + b) / 2 - 0.5;
  out.near = p.haze[0] * out.dist;
  out.far = p.haze[1] * out.dist;
  return out;
}

export function mixView(a: View, b: View, t: number, out: View): View {
  const { lerp } = MathUtils;
  const at = out.at === a.at || out.at === b.at ? out.at.clone() : out.at;
  at.lerpVectors(a.at, b.at, t);
  out.at.copy(at);
  out.az = lerp(a.az, b.az, t);
  out.el = lerp(a.el, b.el, t);
  // Jarak dicampur secara logaritmis supaya zoomnya terasa rata
  out.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t));
  out.sx = lerp(a.sx, b.sx, t);
  out.sy = lerp(a.sy, b.sy, t);
  out.near = lerp(a.near, b.near, t);
  out.far = lerp(a.far, b.far, t);
  return out;
}

export function aim(camera: PerspectiveCamera, v: View, width: number, height: number) {
  const az = MathUtils.degToRad(v.az);
  const el = MathUtils.degToRad(Math.min(89.95, v.el));
  camera.fov = FOV;
  camera.aspect = width / height;
  camera.position.set(v.at.x + Math.sin(az) * Math.cos(el) * v.dist, v.at.y + Math.sin(el) * v.dist, v.at.z + Math.cos(az) * Math.cos(el) * v.dist);
  camera.up.set(0, 1, 0);
  if (v.el > 80) camera.up.set(-Math.sin(az), MathUtils.lerp(1, 0, MathUtils.smoothstep(v.el, 80, 89)), -Math.cos(az)).normalize();
  camera.lookAt(v.at);
  // Kartu proyek melayang 20 satuan di depan kamera, jadi bidang dekatnya tidak boleh melewatinya
  camera.near = Math.min(12, Math.max(1, v.dist * 0.08));
  camera.far = v.dist * 3 + 160;
  camera.setViewOffset(width, height, -v.sx * width, -v.sy * height, width, height);
}

export type Slot = { key: string; top: number; bottom: number };
/**
 * Posisi di antara bagian-bagian halaman sebagai satu angka. 3 berarti tepat di bagian keempat,
 * 3.5 berarti setengah jalan menuju bagian kelima. Di tengah tiap bagian angkanya diam sebentar.
 */
export function along(slots: Slot[], center: number, span: number) {
  if (!slots.length) return 0;
  const last = slots.length - 1;
  let i = 0;
  while (i < last && center >= slots[i].bottom) i++;
  const s = slots[i];
  const reach = Math.min(span, (s.bottom - s.top) / 2);
  if (i > 0 && center - s.top < reach) return i - 0.5 + 0.5 * Math.max(0, (center - s.top) / reach);
  if (i < last && s.bottom - center < reach) return i + 0.5 - 0.5 * Math.max(0, (s.bottom - center) / reach);
  return i;
}
