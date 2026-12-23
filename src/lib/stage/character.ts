import * as THREE from "three";
import { paint } from "./textures";

/**
 * Karakter kartun yang memegang kamera di halaman pembuka. Semua bentuknya dihitung
 * di browser, tanpa file model atau foto. Saat halaman digulir ia tersedot masuk ke kamera,
 * dan melompat keluar lagi saat kembali ke atas.
 */
export type Character = {
  group: THREE.Group;
  flash: THREE.Mesh;
  /** `leave` 0 berarti utuh, 1 berarti sudah di dalam kamera. `lookX` dan `lookY` -1 sampai 1. */
  update: (time: number, leave: number, lookX: number, lookY: number) => { press: number; bob: number; gulp: number };
};

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const smooth = (from: number, to: number, n: number) => {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** Nilai di antara titik-titik [posisi, nilai], dihubungkan dengan halus. */
const along = (points: number[][], at: number) => {
  let i = 0;
  while (i < points.length - 2 && at > points[i + 1][0]) i++;
  const [a, b] = [points[i], points[i + 1]];
  return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], at);
};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const HEAD = 2.1;
const SNAP_EVERY = 7.5;

/** Tabung melengkung yang ketebalannya berubah dari pangkal ke ujung, dengan ujung membulat. `swell` menggembungkan tengahnya. */
function limb(points: THREE.Vector3[], from: number, to: number, power = 1, swell = 0, segments = 28) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, segments, 1, 18);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const center = curve.getPointAt(i / segments);
    const end = Math.sqrt(1 - Math.max(0, (i / segments - 0.9) / 0.1) ** 2);
    const radius = (from + (to - from) * (i / segments) ** power + swell * Math.sin(Math.PI * Math.min(1, (i / segments) * 1.15) ** 0.8)) * Math.max(0.02, end);
    for (let j = 0; j <= 18; j++) {
      const k = i * 19 + j;
      p.fromBufferAttribute(position, k).sub(center).multiplyScalar(radius).add(center);
      position.setXYZ(k, p.x, p.y, p.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Bola yang tiap titiknya digeser menurut arahnya. */
function sculpt(width: number, height: number, shape: (d: THREE.Vector3) => THREE.Vector3) {
  const geometry = new THREE.SphereGeometry(1, width, height).rotateY(Math.PI / 2);
  const position = geometry.attributes.position;
  const d = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const p = shape(d.fromBufferAttribute(position, i).normalize());
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Wajah: bulat di pipi, sedikit menyempit ke dagu. */
const skull = (d: THREE.Vector3, grow = 1) => {
  const jaw = 1 + 0.13 * smooth(0, 0.7, -d.y);
  return v(d.x * jaw * 0.98, d.y * (d.y < 0 ? 0.95 : 1.02), d.z * 0.93 * (1 - 0.05 * smooth(0.3, 1, -d.y))).multiplyScalar(HEAD * grow);
};
/** Titik di permukaan wajah, dari posisi mendatar dan tegak. */
const onFace = (x: number, y: number, out = 0) => {
  const d = v(x / HEAD, y / HEAD, 0);
  d.z = Math.sqrt(Math.max(0, 1 - d.x * d.x - d.y * d.y));
  return skull(d, 1 + out / HEAD);
};

/** Rambut pendek dengan jambul disisir ke atas dan ke samping. */
function hairCap() {
  const line = [[0, 0.62], [0.5, 0.6], [0.95, 0.4], [1.18, -0.02], [1.32, 0.0], [1.5, 0.24], [1.72, 0.2], [2, -0.36], [3.15, -0.5]];
  return sculpt(200, 130, (d) => {
    const angle = Math.atan2(d.x, d.z);
    const edge = along(line, Math.abs(angle));
    const mask = smooth(edge - 0.035, edge + 0.045, d.y);
    const quiff = Math.exp(-((angle - 0.15) ** 2) / 0.9 - (d.y - 0.78) ** 2 / 0.07);
    const groove = Math.sin(angle * 11 + d.y * 7) * 0.5 + Math.sin(angle * 23 - d.y * 9) * 0.25;
    const thick = 0.075 + 0.13 * smooth(0.3, 1, d.y) + 0.13 * quiff + 0.016 * groove * (1 - smooth(0.93, 1, d.y));
    return skull(d.clone(), 1 - 0.09 * (1 - mask) + thick * mask);
  });
}

const flashGlow = () =>
  paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.14, "rgba(255,255,255,.7)");
    g.addColorStop(0.35, "rgba(235,244,250,.2)");
    g.addColorStop(0.65, "rgba(235,244,250,.05)");
    g.addColorStop(1, "rgba(235,244,250,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

export function buildCharacter(): Character {
  const matte = (color: number, roughness: number, more?: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, envMapIntensity: 0.75, ...more });
  const skin = matte(0xe2bca2, 0.6, { emissive: 0x4a3429, emissiveIntensity: 0.55 });
  const blush = matte(0xd6a98d, 0.7, { emissive: 0x4a3429, emissiveIntensity: 0.45 });
  const hair = matte(0x15161a, 0.42, { envMapIntensity: 0.9 });
  const suit = matte(0x1d2024, 0.82);
  const satin = matte(0x2b2f34, 0.5, { side: THREE.DoubleSide });
  const cloth = matte(0xe9ebec, 0.8, { side: THREE.DoubleSide });
  const tieCloth = matte(0x35566a, 0.5, { side: THREE.DoubleSide });
  const ink = matte(0x0e0e11, 0.16, { envMapIntensity: 1.1 });
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const group = new THREE.Group();
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at?: THREE.Vector3) => {
    const mesh = new THREE.Mesh(geometry, material);
    if (at) mesh.position.copy(at);
    parent.add(mesh);
    return mesh;
  };
  const ball = (parent: THREE.Object3D, material: THREE.Material, at: THREE.Vector3, x: number, y = x, z = x) => {
    const mesh = add(parent, new THREE.SphereGeometry(1, 32, 24), material, at);
    mesh.scale.set(x, y, z);
    return mesh;
  };

  /* ---------- Badan dan jas ---------- */

  const DEPTH = 0.62;
  const BACK = -1.95;
  const profile = [[-2.7, 1.42], [-1.4, 1.5], [0, 1.72], [0.9, 1.92], [1.4, 1.78], [1.85, 1.25], [2.15, 0.7]];
  const torso = new THREE.LatheGeometry(
    Array.from({ length: 50 }, (_, i) => -2.7 + (i / 49) * 4.85).map((y) => new THREE.Vector2(along(profile, y), y)),
    64,
  );
  add(group, torso, suit, v(0, 0, BACK)).scale.z = DEPTH;
  ball(group, suit, v(0, -2.65, BACK), 1.42, 0.5, 1.42 * DEPTH);

  /** Lembar kain yang mengikuti lengkung dada, di antara dua garis tepi. */
  const patch = (left: number[][], right: number[][], out: number, material: THREE.Material) => {
    const [bottom, top] = [left[0][0], left[left.length - 1][0]];
    const geometry = new THREE.PlaneGeometry(1, 1, 10, 40);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const y = bottom + (position.getY(i) + 0.5) * (top - bottom);
      const t = position.getX(i) + 0.5;
      const x = along(left, y) * (1 - t) + along(right, y) * t;
      const r = along(profile, y);
      position.setXYZ(i, x, y, BACK + Math.sqrt(Math.max(0, r * r - x * x)) * DEPTH + out);
    }
    geometry.computeVertexNormals();
    add(group, geometry, material);
  };
  const mirror = (points: number[][]) => points.map(([y, x]) => [y, -x]);
  const opening = [[-0.8, 0.04], [0.6, 0.42], [2.05, 0.6]];
  const lapel = [[-0.8, 0.34], [0.5, 1.02], [0.95, 1.3], [1.1, 0.98], [2.05, 0.74]];
  const tie = [[-0.8, 0.3], [-0.6, 0.34], [1.45, 0.17], [1.7, 0.15]];
  patch(mirror(opening), opening, 0.02, cloth);
  patch(opening, lapel, 0.05, satin);
  patch(mirror(lapel), mirror(opening), 0.05, satin);
  patch(mirror(tie), tie, 0.07, tieCloth);
  ball(group, tieCloth, v(0, 1.72, -1.0), 0.24, 0.2, 0.16);
  for (const [x, y] of [[-0.62, -1.75], [0.62, -1.75], [-0.62, -2.35], [0.62, -2.35]]) ball(group, ink, v(x, y, BACK + 0.9), 0.11, 0.11, 0.06);

  /* Leher dan kerah */
  add(group, new THREE.CylinderGeometry(0.66, 0.74, 1.2, 40), blush, v(0, 2.3, -1.85));
  for (const side of [1, -1]) {
    const half = new THREE.CylinderGeometry(0.76, 0.98, 0.62, 40, 1, true, side > 0 ? 0.24 : Math.PI, Math.PI - 0.24);
    add(group, half, cloth, v(0, 2.0, -1.8));
    const tip = new THREE.Shape([new THREE.Vector2(0.12, 0.3), new THREE.Vector2(0.74, 0.28), new THREE.Vector2(0.52, -0.42)].map((p) => new THREE.Vector2(p.x * side, p.y)));
    const mesh = add(group, new THREE.ExtrudeGeometry(tip, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), cloth, v(0, 1.9, -0.98));
    mesh.rotation.set(-0.42, side * 0.42, 0);
  }

  /* Kaki pendek, terlihat saat ia berputar masuk ke kamera */
  for (const side of [1, -1]) {
    add(group, limb([v(side * 0.62, -2.7, BACK), v(side * 0.66, -3.5, BACK), v(side * 0.72, -4.3, BACK)], 0.7, 0.5), suit);
    ball(group, ink, v(side * 0.82, -4.4, BACK + 0.3), 0.52, 0.32, 0.86);
  }

  /* ---------- Lengan dan tangan yang memegang badan kamera ---------- */

  for (const side of [1, -1]) {
    const s = (x: number, y: number, z: number) => v(x * side, y, z);
    add(group, limb([s(1.45, 1.15, -1.95), s(2.4, 0.35, -1.95), s(2.95, -0.85, -1.45), s(2.62, -0.75, -0.62)], 0.66, 0.46), suit);
    ball(group, suit, s(1.5, 1.05, -1.95), 0.68, 0.66, 0.62);
    const cuff = add(group, new THREE.CylinderGeometry(0.4, 0.42, 0.26, 32), cloth, s(2.55, -0.62, -0.42));
    cuff.rotation.set(0.95, 0, side * 0.35);
    ball(group, skin, s(2.24, side > 0 ? -0.02 : -0.16, -0.02), 0.36, 0.56, 0.44);
    const heights = side > 0 ? [0.2, -0.12, -0.42] : [0.28, -0.02, -0.31, -0.59];
    heights.forEach((y, i) => add(group, limb([s(2.3, y - 0.02, 0.1), s(2.2, y, 0.52), s(1.88, y, 0.68), s(1.56 + i * 0.05, y, 0.66)], 0.18, 0.15), skin));
  }
  const finger = add(group, limb([v(2.28, 0.2, 0.1), v(2.32, 0.72, 0.18), v(2.08, 1.12, 0.18), v(1.6, 1.24, 0.12)], 0.23, 0.17), skin);

  /* ---------- Kepala ---------- */

  const head = new THREE.Group();
  head.position.set(0, 4.45, -1.7);
  group.add(head);
  add(head, sculpt(80, 60, (d) => skull(d)), skin);
  add(head, hairCap(), hair);

  /* Helai jambul */
  const locks: [number, number, number, number][] = [
    [-1.1, 1.18, -0.75, 0.22], [-0.78, 1.36, -0.2, 0.3], [-0.38, 1.44, 0.3, 0.36], [0.04, 1.46, 0.82, 0.38], [0.46, 1.42, 1.3, 0.36], [0.86, 1.28, 1.68, 0.3], [1.16, 1.1, 1.86, 0.2],
  ];
  for (const [x, y, sweep, size] of locks) {
    const root = onFace(x, y, -0.06);
    add(head, limb([root, v(x + (sweep - x) * 0.2, y + 0.5, root.z + 0.22), v(x + (sweep - x) * 0.62, y + 1.0, root.z - 0.12), v(sweep, y + 1.12, root.z - 0.95)], 0.1, 0.05, 1, size), hair);
  }

  for (const side of [1, -1]) {
    const ear = ball(head, skin, v(side * 2.12, -0.16, -0.05), 0.26, 0.5, 0.36);
    ear.rotation.z = side * -0.14;
    ball(head, blush, v(side * 2.27, -0.14, 0.07), 0.12, 0.27, 0.2);
    ball(head, skin, v(side * 2.07, -0.58, 0.0), 0.17, 0.19, 0.2);
  }
  ball(head, blush, onFace(0, -0.38, 0.03), 0.23, 0.17, 0.2);

  const eyes = [1, -1].map((side) => {
    const eye = new THREE.Group();
    const home = onFace(side * 0.76, 0.02, 0);
    eye.position.copy(home);
    eye.rotation.y = side * 0.36;
    const open = new THREE.Group();
    ball(open, ink, v(0, 0, 0), 0.215, 0.3, 0.1);
    ball(open, white, v(-0.07, 0.11, 0.09), 0.07, 0.075, 0.03);
    ball(open, white, v(0.07, -0.1, 0.085), 0.032, 0.034, 0.02);
    const shut = add(eye, limb([v(-0.27, -0.05, 0.05), v(0, 0.1, 0.12), v(0.27, -0.05, 0.05)], 0.045, 0.045), ink);
    eye.add(open);
    const lid = add(eye, limb([v(side * -0.25, 0.2, 0.05), v(0, 0.32, 0.1), v(side * 0.3, 0.16, 0.03)], 0.035, 0.05), ink);
    head.add(eye);
    const brow = add(head, limb([onFace(side * 0.38, 0.7, 0.03), onFace(side * 0.82, 0.78, 0.05), onFace(side * 1.26, 0.6, 0.03)], 0.075, 0.045, 1, 0.045), hair);
    return { eye, home, open, shut, lid, brow };
  });

  /* Mulut: senyum terbuka, dan bulat saat kaget */
  const half = (w: number, h: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    s.quadraticCurveTo(0, -0.07, w, 0);
    s.bezierCurveTo(w * 0.9, -h * 1.25, -w * 0.9, -h * 1.25, -w, 0);
    return s;
  };
  const smile = new THREE.Group();
  smile.position.copy(onFace(0.06, -0.88, 0.015));
  smile.rotation.set(0.42, 0.03, 0.05);
  const inside = new THREE.MeshBasicMaterial({ color: 0x2a1714 });
  add(smile, new THREE.ExtrudeGeometry(half(0.44, 0.36), { depth: 0.02, bevelSize: 0.03, bevelThickness: 0.02 }), inside);
  const teeth = new THREE.Shape([v(-0.36, -0.035, 0), v(0, -0.06, 0), v(0.36, -0.035, 0), v(0.3, -0.13, 0), v(0, -0.17, 0), v(-0.3, -0.13, 0)].map((p) => new THREE.Vector2(p.x, p.y)));
  add(smile, new THREE.ShapeGeometry(teeth), new THREE.MeshBasicMaterial({ color: 0xf1f1ef }), v(0, 0, 0.055));
  head.add(smile);
  const gasp = ball(head, inside, onFace(0.02, -1.0, -0.02), 0.2, 0.26, 0.08);
  gasp.rotation.x = 0.45;

  /* Kilat lampu kamera */
  const flash = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: flashGlow(), transparent: true, depthWrite: false, depthTest: false }),
  );
  flash.position.set(0, 1.2, 0.75);
  flash.renderOrder = 20;
  flash.visible = false;

  let turn = 0;
  let nod = 0;
  let before = 0;

  return {
    group,
    flash,
    update(time, leave, lookX, lookY) {
      const dt = clamp(time - before, 0, 0.05);
      before = time;
      const stay = 1 - smooth(0, 0.2, leave);
      const ease = 1 - Math.exp(-dt * 6);
      turn += (lookX * 0.42 - turn) * ease;
      nod += (lookY * 0.2 - nod) * ease;

      /* Sesekali memotret: jari turun, satu mata mengedip, lampu menyala sekejap. */
      const beat = (time + SNAP_EVERY - 2.4) % SNAP_EVERY;
      const snapping = time > 2.4 ? stay : 0;
      const wink = snapping * smooth(0, 0.12, beat) * (1 - smooth(0.75, 0.95, beat));
      const press = snapping * smooth(0.18, 0.28, beat) * (1 - smooth(0.36, 0.5, beat));
      const spark = snapping * smooth(0.27, 0.31, beat) * (1 - smooth(0.33, 0.75, beat));

      /* Tersedot ke kamera: mengecil, memanjang, dan berputar. */
      const pull = smooth(0.1, 0.82, leave);
      const size = Math.max(0.0001, 1 - pull);
      const stretch = 1 + Math.sin(pull * Math.PI) * 0.55;
      group.visible = leave < 0.82;
      group.scale.set(size / Math.sqrt(stretch), size * stretch, size / Math.sqrt(stretch));
      group.rotation.set(0, pull * 3.4, pull * pull * 1.5);
      group.position.set(0, pull * 0.1, -pull * 0.2);

      const breath = Math.sin(time * 1.9);
      head.position.y = 4.45 + breath * 0.035;
      head.rotation.set(0.05 + nod + wink * 0.06, 0.14 + turn, -0.06 + Math.sin(time * 0.8) * 0.025 + wink * 0.1);

      const shock = smooth(0.01, 0.12, leave);
      const blinkAt = time % 3.7;
      const blink = blinkAt < 0.16 && !shock ? Math.abs(blinkAt / 0.08 - 1) : 1;
      eyes.forEach(({ eye, home, open, shut, lid, brow }, i) => {
        const openness = Math.min(blink, i === 0 ? 1 - wink : 1);
        open.visible = lid.visible = openness > 0.2;
        shut.visible = !open.visible;
        open.scale.set(1 + shock * 0.15, openness * (1 + shock * 0.2), 1);
        eye.position.set(home.x + turn * 0.22, home.y - nod * 0.35, home.z);
        brow.position.y = shock * 0.2 + (i === 1 ? wink * 0.12 : wink * -0.06);
      });
      smile.visible = shock < 0.5;
      smile.scale.set(1 + wink * 0.12, 1 + wink * 0.2, 1);
      gasp.visible = !smile.visible;
      finger.position.y = -press * 0.05;

      const burst = Math.max(spark * 0.9, Math.exp(-(((leave - 0.8) / 0.07) ** 2)) * 0.9);
      flash.visible = burst > 0.01;
      flash.material.opacity = burst;
      flash.scale.setScalar(2.5 + burst * 3.5);

      return { press, bob: breath * 0.03 * stay, gulp: Math.sin(smooth(0.72, 1, leave) * Math.PI) };
    },
  };
}
