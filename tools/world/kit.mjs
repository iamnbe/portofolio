/**
 * Alat kecil untuk menyusun model dari bentuk dasar.
 * Satuan: satu petak 10 x 10. Permukaan petak ada di y = 0, sisi depan menghadap +z.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Warna model. Diambil dari peta penerbangan: gading, sage, tan kontur, biru air, magenta. */
export const C = {
  ivory: "#f4f0e6",
  white: "#fbfaf5",
  bone: "#e6e0d1",
  stone: "#cbc7ba",
  slate: "#7d8a86",
  ink: "#263a35",
  coal: "#1b2926",
  wood: "#d3a878",
  oak: "#b07f51",
  bark: "#7b5839",
  sage: "#a9bd9d",
  moss: "#86a083",
  pine: "#5d7f6c",
  lawn: "#c3d2b4",
  water: "#8fbecd",
  deep: "#4f8aa3",
  magenta: "#b0205f",
  rose: "#d9859f",
  brass: "#cfa659",
  sand: "#e3cfa6",
  coffee: "#5b3a27",
  glass: "#9db8b7",
  skin: "#e3bb9d",
};

const rand = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Membalik segitiga yang menghadap ke dalam. Tandanya: isi bendanya bernilai negatif. */
function faceOut(g) {
  if (!g.attributes.normal) g.computeVertexNormals();
  g.computeBoundingBox();
  const p = g.attributes.position, n = g.attributes.normal, m = g.boundingBox.getCenter(new THREE.Vector3());
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let volume = 0;
  for (let i = 0; i < p.count; i += 3) volume += a.fromBufferAttribute(p, i).sub(m).dot(b.fromBufferAttribute(p, i + 1).sub(m).cross(c.fromBufferAttribute(p, i + 2).sub(m)));
  if (volume > -1e-5) return;
  for (let i = 0; i < p.count; i += 3) for (const t of [p, n]) for (let k = 0; k < 3; k++) { const x = t.array[(i + 1) * 3 + k]; t.array[(i + 1) * 3 + k] = t.array[(i + 2) * 3 + k]; t.array[(i + 2) * 3 + k] = x; }
  // Normal ikut dibalik hanya kalau memang menghadap ke arah yang salah
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
    for (let j = 0; j < 3; j++) if (b.dot(a.fromBufferAttribute(n, i + j)) < 0) n.setXYZ(i + j, -a.x, -a.y, -a.z);
  }
}

export class Kit {
  constructor(name, seed = 1) {
    this.name = name;
    this.random = rand(seed);
    this.matrix = new THREE.Matrix4();
    /** @type {{node:string, geo:THREE.BufferGeometry, color:THREE.Color, glow:number, fine:boolean}[]} */
    this.parts = [];
    this.nodes = { still: { pivot: [0, 0, 0] } };
    this.node = "still";
    this.people = [];
    this.marks = {};
  }

  between(a, b) {
    return a + (b - a) * this.random();
  }

  /** Semua bentuk di dalam `fn` digeser, diputar, dan diperbesar bersama. */
  at(x, y, z, turn, fn, scale = 1) {
    if (typeof turn === "function") [turn, fn, scale] = [0, turn, fn ?? 1];
    const before = this.matrix.clone();
    this.matrix.multiply(
      new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(Array.isArray(turn) ? new THREE.Euler(...turn) : new THREE.Euler(0, turn, 0)), new THREE.Vector3().setScalar(scale)),
    );
    fn();
    this.matrix.copy(before);
  }

  /** Bagian yang bergerak sendiri. Titik putarnya ada di posisi saat ini ditambah (x, y, z). */
  moving(name, x, y, z, fn) {
    const pivot = new THREE.Vector3(x, y, z).applyMatrix4(this.matrix);
    const turn = new THREE.Quaternion();
    this.matrix.decompose(new THREE.Vector3(), turn, new THREE.Vector3());
    this.nodes[name] = { pivot: pivot.toArray(), turn: turn.toArray() };
    const before = this.matrix;
    const wasIn = this.node;
    this.matrix = new THREE.Matrix4();
    this.node = name;
    fn();
    this.matrix = before;
    this.node = wasIn;
  }

  /** Titik bernama yang dibaca oleh situs, misalnya asal uap kopi. */
  mark(name, x, y, z) {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(this.matrix);
    (this.marks[name] ??= []).push(p.toArray().map((n) => +n.toFixed(3)));
  }

  /** Orang kecil. `turn` arah hadap, `mood` cara bergeraknya. */
  person(x, z, turn = 0, color = "ivory", mood = "stand", y = 0) {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(this.matrix);
    const e = new THREE.Euler().setFromRotationMatrix(this.matrix, "YXZ");
    this.people.push({ p: p.toArray().map((n) => +n.toFixed(3)), turn: +(turn + e.y).toFixed(3), color, mood });
  }

  /* ---------- Bentuk ---------- */

  put(geo, color, { x = 0, y = 0, z = 0, turn = 0, tilt = 0, roll = 0, glow = 0, power = 1, fine = true, scale } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (scale) g.scale(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, turn, roll, "YXZ")));
    g.translate(x, y, z);
    g.applyMatrix4(this.matrix);
    faceOut(g);
    this.parts.push({ node: this.node, geo: g, color: new THREE.Color(C[color] ?? color), glow, power, fine });
  }

  /** Balok. `y` adalah alasnya. `round` membulatkan tepinya. */
  box(w, h, d, color, o = {}) {
    const geo = o.round ? new RoundedBoxGeometry(w, h, d, o.steps ?? 2, Math.min(o.round, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    if (!o.center) geo.translate(0, h / 2, 0);
    this.put(geo, color, o);
  }

  /** Silinder atau kerucut terpancung, `y` alasnya. */
  rod(r, h, color, o = {}) {
    const geo = new THREE.CylinderGeometry(o.top ?? r, r, h, o.sides ?? 24, 1, o.open ?? false);
    if (!o.center) geo.translate(0, h / 2, 0);
    this.put(geo, color, o);
  }

  ball(r, color, o = {}) {
    this.put(new THREE.SphereGeometry(r, o.sides ?? 20, Math.round((o.sides ?? 20) * 0.7)), color, o);
  }

  ring(r, thick, color, o = {}) {
    const geo = new THREE.TorusGeometry(r, thick, o.round ?? 8, o.sides ?? 40, o.arc ?? Math.PI * 2);
    if (o.flat !== false) geo.rotateX(Math.PI / 2);
    this.put(geo, color, o);
  }

  /** Bentuk putar dari profil [jari-jari, tinggi]. */
  lathe(points, color, o = {}) {
    // Arah profil dibetulkan supaya permukaannya selalu menghadap keluar.
    const area = points.reduce((s, [r, y], i) => { const [r2, y2] = points[(i + 1) % points.length]; return s + r * y2 - r2 * y; }, 0);
    if (area < 0) points = [...points].reverse();
    this.put(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), o.sides ?? 36), color, o);
  }

  /** Bidang datar yang ditebalkan ke atas. `points` atau `shape` digambar di bidang lantai (x, z). */
  slab(shape, h, color, o = {}) {
    const s = Array.isArray(shape) ? new THREE.Shape(shape.map(([x, z]) => new THREE.Vector2(x, -z))) : shape;
    const bevel = o.bevel ?? 0;
    const geo = new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, bevelOffset: -bevel, curveSegments: o.curve ?? 12 });
    geo.translate(0, 0, bevel);
    geo.rotateX(-Math.PI / 2);
    this.put(geo, color, o);
  }

  /** Seperti slab, tapi berdiri: digambar di bidang (x, y) dan ditebalkan ke arah z. */
  plate(shape, d, color, o = {}) {
    const s = Array.isArray(shape) ? new THREE.Shape(shape.map(([x, y]) => new THREE.Vector2(x, y))) : shape;
    const bevel = o.bevel ?? 0;
    const geo = new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, bevelOffset: -bevel, curveSegments: o.curve ?? 12 });
    geo.translate(0, 0, bevel - d / 2);
    this.put(geo, color, o);
  }

  /** Pipa yang mengikuti titik-titik. */
  pipe(points, r, color, o = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), o.closed ?? false, "catmullrom", o.tension ?? 0.5);
    this.put(new THREE.TubeGeometry(curve, o.steps ?? points.length * 8, r, o.sides ?? 6, o.closed ?? false), color, o);
  }

  /** Batang lurus dari a ke b. */
  bar(a, b, r, color, o = {}) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const geo = o.square ? new THREE.BoxGeometry(r * 2, from.distanceTo(to), r * 2) : new THREE.CylinderGeometry(r, r, from.distanceTo(to), o.sides ?? 6);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
    this.put(geo, color, { ...o, x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, z: (from.z + to.z) / 2 });
  }

  /* ---------- Perabot model ---------- */

  tree(x, z, s = 1, kind = "round", color) {
    this.at(x, 0, z, this.between(0, 6), () => {
      if (kind === "round") {
        this.rod(0.07 * s, 0.9 * s, "bark", { sides: 6 });
        this.ball(0.55 * s, color ?? "sage", { y: 1.25 * s, sides: 14, scale: [1, 1.08, 1] });
        this.ball(0.34 * s, color ?? "sage", { x: 0.34 * s, y: 0.98 * s, z: 0.1 * s, sides: 12 });
      } else if (kind === "layer") {
        // Pohon model arsitek: cakram bertumpuk di satu tusuk.
        this.rod(0.05 * s, 2.2 * s, "bark", { sides: 6 });
        [0.62, 0.72, 0.62, 0.46, 0.26].forEach((r, i) => this.rod(r * s, 0.11 * s, color ?? "moss", { y: (0.7 + i * 0.3) * s, sides: 18 }));
      } else {
        this.rod(0.06 * s, 0.4 * s, "bark", { sides: 6 });
        this.rod(0.5 * s, 1.9 * s, color ?? "pine", { y: 0.35 * s, top: 0.02, sides: 12 });
      }
    });
  }

  bush(x, z, s = 1, color = "moss") {
    this.ball(0.3 * s, color, { x, y: 0.16 * s, z, sides: 10, scale: [1.2, 0.85, 1] });
  }

  lamp(x, z, h = 2, o = {}) {
    this.rod(0.045, h, "ink", { x, z, sides: 6 });
    this.rod(0.1, 0.06, "ink", { x, z, sides: 10 });
    this.ball(o.r ?? 0.15, "#ffe9bf", { x, y: h + 0.1, z, sides: 12, glow: o.glow ?? 1, power: 9 });
  }

  flag(x, z, h = 1.6, color = "magenta") {
    this.rod(0.03, h, "ink", { x, z, sides: 6 });
    this.plate([[0, 0], [0.7, -0.18], [0, -0.4]], 0.03, color, { x: x + 0.02, y: h, z });
  }

  bench(x, z, turn = 0) {
    this.at(x, 0, z, turn, () => {
      this.box(1.1, 0.07, 0.36, "wood", { y: 0.24 });
      for (const s of [-0.42, 0.42]) this.box(0.06, 0.24, 0.3, "ink", { x: s });
    });
  }

  car(x, z, turn = 0, color = "white") {
    this.at(x, 0, z, turn, () => {
      this.box(1.5, 0.34, 0.74, color, { y: 0.12, round: 0.1 });
      this.box(0.86, 0.3, 0.64, "glass", { x: -0.06, y: 0.42, round: 0.1 });
      for (const [a, b] of [[-0.46, 0.34], [0.46, 0.34], [-0.46, -0.34], [0.46, -0.34]]) this.rod(0.15, 0.08, "coal", { x: a, y: 0.15, z: b, tilt: Math.PI / 2, center: true, sides: 14 });
      for (const s of [0.24, -0.24]) this.box(0.03, 0.08, 0.14, "#fff2cf", { x: 0.75, y: 0.26, z: s, glow: 0.9 });
    });
  }

  steps(x, z, w, n, rise, run, color = "bone", turn = 0) {
    this.at(x, 0, z, turn, () => {
      for (let i = 0; i < n; i++) this.box(w, rise, run * (n - i), color, { y: i * rise, z: (run * (n - i)) / 2 });
    });
  }

  crate(x, y, z, s = 0.6, color = "wood", turn = 0) {
    this.at(x, y, z, turn, () => {
      this.box(s, s, s, color);
      for (const e of [-1, 1]) this.box(s + 0.03, 0.06, s + 0.03, "oak", { y: e < 0 ? 0.02 : s - 0.07 });
    });
  }

  cone(x, z, s = 1) {
    this.box(0.34 * s, 0.05, 0.34 * s, "magenta", { x, z });
    this.rod(0.13 * s, 0.44 * s, "magenta", { x, y: 0.04, z, top: 0.03, sides: 12 });
    this.rod(0.104 * s, 0.1 * s, "white", { x, y: 0.17 * s, z, top: 0.08 * s, sides: 12 });
  }

  /** Jendela berbingkai di dinding yang menghadap +z. Menyala saat malam. */
  window(x, y, z, w, h, o = {}) {
    this.box(w + 0.1, h + 0.1, 0.06, o.frame ?? "white", { x, y: y - 0.05, z });
    this.box(w, h, 0.05, o.color ?? "glass", { x, y, z: z + 0.025, glow: o.glow ?? 0.9 });
    if (o.split) for (let i = 1; i < o.split; i++) this.box(0.05, h, 0.04, o.frame ?? "white", { x: x - w / 2 + (w * i) / o.split, y, z: z + 0.045 });
  }

  /** Tenda garis di depan toko. */
  awning(x, y, z, w, d, a = "magenta", b = "white", n = 7, drop = 0.42) {
    for (let i = 0; i < n; i++) {
      const s = w / n;
      this.plate([[0, 0], [d, -drop], [d, -drop - 0.12], [d - 0.03, -drop - 0.12], [d - 0.03, -drop - 0.03], [0, -0.04]], s, i % 2 ? b : a, { x: x - w / 2 + s * (i + 0.5), y, z, turn: -Math.PI / 2 });
    }
  }

  /** Tenda bazar beratap limas. */
  tent(x, z, s = 1, color = "white", turn = 0) {
    this.at(x, 0, z, turn, () => {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.rod(0.05, 1.5, "bone", { x: a * 0.86, z: b * 0.86, sides: 6 });
      this.put(new THREE.ConeGeometry(1.42, 0.85, 4, 1, false).rotateY(Math.PI / 4), color, { y: 1.5 + 0.425 });
      this.box(2, 0.2, 2, color, { y: 1.36 });
    }, s);
  }
}

/** Petak dengan sudut membulat. */
export const roundedSquare = (size, r) => {
  const h = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + r, -h).lineTo(h - r, -h).absarc(h - r, -h + r, r, -Math.PI / 2, 0).lineTo(h, h - r).absarc(h - r, h - r, r, 0, Math.PI / 2);
  s.lineTo(-h + r, h).absarc(-h + r, h - r, r, Math.PI / 2, Math.PI).lineTo(-h, -h + r).absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
export { THREE };
