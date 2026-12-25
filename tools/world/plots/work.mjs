/* Petak pekerjaan dan kafe: 13, 12, 11, 10, 9. */
import { THREE } from "../kit.mjs";

const PI = Math.PI;

/** Gedung toko kecil dengan etalase. Dipakai di petak 13. */
function shop(k, w, h, d) {
  k.box(w, 0.12, d + 0.5, "bone", { z: 0.2 });
  k.box(w, h, d, "ivory", { y: 0.12 });
  k.box(w + 0.16, 0.16, d + 0.16, "white", { y: h + 0.12 });
  for (const [x, z, a, b] of [[0, -d / 2, w + 0.16, 0.1], [0, d / 2, w + 0.16, 0.1], [-w / 2, 0, 0.1, d], [w / 2, 0, 0.1, d]]) k.box(a, 0.28, b, "white", { x, y: h + 0.26, z });
  k.box(w + 0.1, 0.5, 0.16, "magenta", { y: h - 0.42, z: d / 2 + 0.06 });
  k.box(w * 0.42, 0.24, 0.05, "#fff4dc", { y: h - 0.29, z: d / 2 + 0.16, glow: 0.8 });
  const n = 5;
  for (let i = 0; i < n; i++) {
    const s = (w - 0.4) / n;
    if (i === 2) {
      k.box(s - 0.08, 1.36, 0.06, "ink", { x: -w / 2 + 0.2 + s * (i + 0.5), y: 0.12, z: d / 2 + 0.02 });
      k.box(s - 0.2, 1.2, 0.05, "glass", { x: -w / 2 + 0.2 + s * (i + 0.5), y: 0.16, z: d / 2 + 0.05, glow: 0.9 });
    } else k.window(-w / 2 + 0.2 + s * (i + 0.5), 0.42, d / 2 + 0.02, s - 0.16, 1.02, { glow: 0.9 });
  }
  k.awning(0, h - 0.44, d / 2 + 0.1, w, 0.72, "magenta", "white", 11, 0.24);
  for (const s of [-1, 1]) {
    k.box(0.7, 0.36, 0.6, "stone", { x: s * w * 0.26, y: h + 0.28, z: -0.5 });
    k.rod(0.2, 0.04, "slate", { x: s * w * 0.26, y: h + 0.64, z: -0.5, sides: 16 });
  }
  k.window(0, 0.9, 0, 0.9, 0.7, { glow: 0.7 }); // tertutup dinding, hanya menambah bayangan
}

/** 13. Alfamidi: lima divisi dialirkan ke satu pusat data. */
export function alfamidi(k) {
  // Jalan di belakang dan kiri
  k.slab([[-4.7, -4.7], [4.7, -4.7], [4.7, -3.75], [-3.7, -3.75], [-3.7, 4.7], [-4.7, 4.7]], 0.03, "stone");
  for (let i = 0; i < 9; i++) k.box(0.5, 0.02, 0.07, "white", { x: -3.2 + i * 0.95, y: 0.03, z: -4.22 });
  for (let i = 0; i < 8; i++) k.box(0.07, 0.02, 0.5, "white", { x: -4.2, y: 0.03, z: -3 + i * 1 });
  k.at(-1.15, 0, -1.75, 0, () => shop(k, 4.3, 2.1, 2.7));
  k.moving("pin", -1.15, 3.1, -1.85, () => {
    k.lathe([[0.001, 0], [0.12, 0.2], [0.34, 0.7], [0.68, 1.24], [0.86, 1.72], [0.84, 2.14], [0.62, 2.5], [0.3, 2.68], [0.001, 2.72]], "magenta", { sides: 40, fine: false });
    k.ball(0.36, "white", { y: 1.78, z: 0.62, sides: 24, scale: [1, 1, 0.55] });
    k.ball(0.36, "white", { y: 1.78, z: -0.62, sides: 24, scale: [1, 1, 0.55] });
  });
  // Pusat data: tiga cakram bertumpuk
  k.at(2.55, 0, -1.55, 0, () => {
    k.rod(1.42, 0.1, "bone", { sides: 40 });
    for (let i = 0; i < 3; i++) {
      k.rod(1.12, 0.52, "white", { y: 0.16 + i * 0.66, sides: 44 });
      k.rod(1.02, 0.14, "deep", { y: 0.68 + i * 0.66 - (i === 2 ? 0 : 0), sides: 44, glow: i < 2 ? 0.5 : 0 });
      for (let j = 0; j < 3; j++) k.box(0.1, 0.1, 0.06, j ? "deep" : "magenta", { x: -0.2 + j * 0.2, y: 0.36 + i * 0.66, z: 1.11, glow: 0.8 });
    }
    k.rod(1.12, 0.1, "white", { y: 2.14, sides: 44 });
  });
  // Lima divisi
  const pads = [[-2.75, 2.75], [-1.2, 3.35], [0.45, 3.5], [2.1, 3.2], [3.6, 2.25]];
  pads.forEach(([x, z], i) => {
    k.rod(0.72, 0.16, i % 2 ? "bone" : "white", { x, z, sides: 32 });
    k.pipe([[x, 0.07, z], [x * 0.8 + 0.35, 0.07, z - 1.0], [2.2 + (i - 2) * 0.16, 0.07, 0.7], [2.55 + (i - 2) * 0.22, 0.07, -0.3]], 0.05, "brass", { fine: false, steps: 26 });
    k.mark("pad", x, 0.2, z);
  });
  const [survey, invest, legal, renovate, operate] = pads;
  k.at(survey[0], 0.16, survey[1], 0.4, () => {
    for (let a = 0; a < 3; a++) k.bar([Math.cos(a * 2.09) * 0.4, 0, Math.sin(a * 2.09) * 0.4], [0, 0.95, 0], 0.035, "wood");
    k.box(0.34, 0.3, 0.26, "ink", { y: 0.94, round: 0.05 });
    k.rod(0.09, 0.42, "brass", { y: 1.1, z: 0.1, tilt: PI / 2, center: true, sides: 14 });
  });
  k.at(invest[0], 0.16, invest[1], 0, () => {
    for (const [x, z, n] of [[-0.22, 0, 6], [0.2, -0.12, 9], [0.12, 0.3, 3]]) for (let i = 0; i < n; i++) k.rod(0.2, 0.07, "brass", { x: x + k.between(-0.02, 0.02), y: i * 0.08, z, sides: 20 });
  });
  k.at(legal[0], 0.16, legal[1], -0.25, () => {
    for (let i = 0; i < 4; i++) k.box(0.74, 0.03, 0.9, i % 2 ? "white" : "bone", { y: i * 0.04, turn: k.between(-0.12, 0.12) });
    k.rod(0.17, 0.12, "ink", { x: 0.1, y: 0.16, z: 0.05, sides: 18 });
    k.rod(0.07, 0.34, "wood", { x: 0.1, y: 0.28, z: 0.05, top: 0.1, sides: 14 });
    k.ball(0.13, "wood", { x: 0.1, y: 0.68, z: 0.05, sides: 14 });
  });
  k.at(renovate[0], 0.16, renovate[1], 0.35, () => {
    for (const s of [-0.16, 0.16]) k.bar([s, 0, 0.28], [s * 0.8, 1.25, -0.2], 0.03, "wood", { square: true });
    for (let i = 1; i < 6; i++) k.bar([-0.16, i * 0.2, 0.28 - i * 0.077], [0.16, i * 0.2, 0.28 - i * 0.077], 0.022, "wood");
    for (let i = 0; i < 3; i++) k.box(0.3, 0.12, 0.16, "rose", { x: 0.36, y: i * 0.13, z: -0.1 + (i % 2) * 0.05 });
  });
  k.at(operate[0], 0.16, operate[1], -0.4, () => {
    k.crate(-0.16, 0, 0, 0.44, "wood", 0.2);
    k.crate(0.28, 0, 0.1, 0.36, "sand", -0.1);
    k.crate(-0.04, 0.44, 0, 0.32, "white", 0.5);
  });
  // Grafik KPI yang ikut jadi deretan gedung
  for (let i = 0; i < 5; i++) k.box(0.4, 0.05, 0.4, "bone", { x: 4.15, z: -3.2 + i * 0.62 + 0.0 });
  [0.7, 1.15, 0.95, 1.7, 2.3].forEach((h, i) => k.moving(`bar${i}`, 4.15, 0.05, -0.72 - i * 0.62, () => k.box(0.34, h, 0.34, i === 4 ? "magenta" : "water")));
  k.tree(-2.9, 1.2, 0.95);
  k.tree(-3.1, 0.2, 0.75);
  k.tree(0.95, -3.2, 0.8, "layer");
  k.lamp(-3.45, 1.95, 1.9);
  k.car(-4.2, 1.6, PI / 2, "water");
  k.mark("pulse", -1.15, 0.05, -1.75);
  k.person(-1.1, 0.65, 0.2, "magenta");
  k.person(-1.7, 0.9, 0.9, "ink", "walk");
  k.person(-2.1, 3.35, 0.7, "sage");
  k.person(-0.35, 2.7, 2.6, "wood");
  k.person(1.3, 2.6, -0.4, "ivory");
  k.person(2.9, 3.0, -2.2, "deep");
  k.person(3.2, 0.5, 2.8, "ink");
  k.person(1.0, 0.6, 1.8, "white");
}

/** 12. Alfamart: gedung yang sedang dibangun, dari formulir kertas ke aplikasi. */
export function alfamart(k) {
  k.slab([[-4.5, -4.4], [2.1, -4.4], [2.4, -0.6], [1.6, 1.3], [-3.9, 1.5], [-4.6, -0.5]], 0.04, "sand", { bevel: 0.01 });
  // Gedung setengah jadi
  k.at(-1.3, 0.04, -1.9, 0, () => {
    k.box(5, 0.2, 3.6, "stone");
    for (const x of [-2.3, -0.77, 0.77, 2.3]) for (const z of [-1.6, 1.6]) k.box(0.22, 2.1, 0.22, "bone", { x, y: 0.2, z });
    for (const z of [-1.6, 1.6]) k.box(4.9, 0.2, 0.24, "bone", { y: 2.3, z });
    for (const x of [-2.3, 2.3]) k.box(0.24, 0.2, 3.3, "bone", { x, y: 2.3 });
    k.box(2.9, 0.14, 3.4, "ivory", { x: -0.95, y: 2.5 });
    // Dinding bata yang baru naik sebagian
    for (let r = 0; r < 9; r++) {
      const n = 9 - Math.max(0, r - 4);
      for (let i = 0; i < n; i++) k.box(0.47, 0.19, 0.18, (i * 7 + r * 3) % 5 === 0 ? "#d29a86" : "#dcae98", { x: -2.05 + i * 0.5 + (r % 2) * 0.12, y: 0.2 + r * 0.21, z: -1.6, fine: r > 5 || i > 6 });
    }
    k.box(0.16, 2.1, 3, "white", { x: -2.3, y: 0.2 });
    for (let i = 0; i < 7; i++) k.bar([0.6 + i * 0.26, 2.5, 1.5], [0.6 + i * 0.26, 3.05 + (i % 2) * 0.1, 1.5], 0.02, "slate");
    // Perancah di depan
    for (const x of [-2.4, -1.3, -0.2]) for (const z of [2.0, 2.6]) k.rod(0.035, 2.9, "slate", { x, z, sides: 6 });
    for (const y of [1.0, 2.0]) {
      k.box(2.5, 0.06, 0.66, "wood", { x: -1.3, y, z: 2.3 });
      for (const z of [2.0, 2.6]) k.bar([-2.4, y + 0.42, z], [-0.2, y + 0.42, z], 0.025, "slate");
    }
    k.bar([-2.4, 0, 2.6], [-1.3, 1, 2.6], 0.02, "slate");
    k.bar([-1.3, 1, 2.6], [-0.2, 2, 2.6], 0.02, "slate");
    k.window(1.55, 0.7, 1.62, 1.2, 1.1, { split: 2, glow: 0.7 });
  });
  // Derek menara
  k.at(-3.95, 0, -3.95, 0, () => {
    k.box(0.9, 0.24, 0.9, "stone");
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.bar([x * 0.2, 0.2, z * 0.2], [x * 0.2, 6.4, z * 0.2], 0.035, "magenta", { square: true });
    for (let i = 0; i < 9; i++) {
      const a = 0.4 + i * 0.66;
      k.bar([-0.2, a, 0.2], [0.2, a + 0.66, 0.2], 0.018, "magenta");
      k.bar([0.2, a, -0.2], [0.2, a + 0.66, 0.2], 0.018, "magenta");
      k.bar([0.2, a, -0.2], [-0.2, a + 0.66, -0.2], 0.018, "magenta");
      k.bar([-0.2, a, 0.2], [-0.2, a + 0.66, -0.2], 0.018, "magenta");
    }
    k.moving("crane", 0, 6.4, 0, () => {
      k.box(0.6, 0.12, 0.6, "ink");
      k.box(0.5, 0.56, 0.5, "white", { x: 0.1, y: 0.12, z: 0.36, round: 0.05 });
      k.box(0.03, 0.26, 0.36, "glass", { x: 0.36, y: 0.28, z: 0.36, glow: 0.8 });
      for (const [y, z] of [[0.2, -0.14], [0.2, 0.14], [0.52, 0]]) k.bar([-1.9, y, z], [5.6, y, z], 0.028, "magenta", { square: true });
      for (let i = 0; i < 18; i++) { const x = -1.8 + i * 0.41; k.bar([x, 0.2, -0.14], [x + 0.2, 0.52, 0], 0.014, "magenta"); k.bar([x + 0.2, 0.52, 0], [x + 0.41, 0.2, 0.14], 0.014, "magenta"); }
      k.bar([0, 0.2, 0], [0, 1.5, 0], 0.04, "magenta");
      k.bar([0, 1.5, 0], [4.6, 0.52, 0], 0.014, "ink");
      k.bar([0, 1.5, 0], [-1.7, 0.52, 0], 0.014, "ink");
      k.box(0.7, 0.5, 0.5, "stone", { x: -1.6, y: -0.2 });
      k.box(0.3, 0.1, 0.36, "ink", { x: 4.4, y: 0.1 });
      k.bar([4.4, 0.1, 0], [4.4, -1.7, 0], 0.012, "ink");
      k.box(1.5, 0.1, 0.9, "ivory", { x: 4.4, y: -2.36 });
      for (const [a, b] of [[-0.7, -0.4], [0.7, -0.4], [0.7, 0.4], [-0.7, 0.4]]) k.bar([4.4, -1.7, 0], [4.4 + a, -2.26, b], 0.01, "ink");
    });
  });
  // Papan jepit berisi formulir, lalu ponsel yang menggantikannya
  k.at(3.15, 0, -2.75, -0.42, () => k.at(0, 0, 0, [-0.1, 0, 0], () => {
    k.box(2.5, 3.5, 0.14, "wood", { round: 0.07 });
    k.box(2.16, 3.0, 0.05, "white", { y: 0.14, z: 0.09 });
    k.box(0.9, 0.24, 0.22, "brass", { y: 3.24, z: 0.08, round: 0.05 });
    for (let i = 0; i < 6; i++) {
      k.box(0.2, 0.2, 0.03, i < 4 ? "magenta" : "bone", { x: -0.8, y: 2.45 - i * 0.4, z: 0.12 });
      k.box(1.1 - (i % 3) * 0.22, 0.09, 0.02, "slate", { x: 0.08 - (i % 3) * 0.11, y: 2.5 - i * 0.4, z: 0.12 });
    }
  }));
  k.at(3.2, 0, 1.55, -0.5, () => {
    k.box(1.7, 0.16, 1.1, "bone", { round: 0.06 });
    k.at(0, 0.14, 0, [-0.16, 0, 0], () => {
      k.box(1.36, 2.7, 0.18, "ink", { round: 0.16, steps: 3 });
      k.box(1.18, 2.46, 0.03, "#eef4ee", { y: 0.12, z: 0.09, glow: 0.45 });
      k.box(0.96, 0.2, 0.03, "magenta", { y: 2.2, z: 0.11 });
      for (let i = 0; i < 4; i++) { k.box(0.96, 0.26, 0.03, "white", { y: 1.76 - i * 0.36, z: 0.11 }); k.box(0.86 - i * 0.18, 0.07, 0.03, "deep", { x: -(i * 0.09), y: 1.82 - i * 0.36, z: 0.13 }); }
      k.box(0.96, 0.24, 0.03, "pine", { y: 0.26, z: 0.11 });
    });
  });
  // Stempel persetujuan
  k.slab([[-0.6, 2.35], [1.25, 2.1], [1.5, 3.9], [-0.35, 4.15]], 0.03, "white");
  k.moving("stamp", 0.45, 0.05, 3.1, () => {
    k.box(1.25, 0.14, 0.72, "magenta", { round: 0.03 });
    k.box(1.34, 0.26, 0.8, "wood", { y: 0.14, round: 0.06 });
    k.rod(0.13, 0.62, "oak", { y: 0.4, top: 0.2, sides: 18 });
    k.ball(0.27, "oak", { y: 1.12, sides: 20 });
  });
  k.mark("stamp", 0.45, 0.04, 3.1);
  k.crate(-3.4, 0, 2.6, 0.7, "wood", 0.3);
  k.crate(-2.6, 0, 2.9, 0.55, "sand", -0.2);
  k.crate(-3.2, 0.7, 2.6, 0.45, "wood", 0.7);
  for (let i = 0; i < 5; i++) k.bar([-3.9 + i * 0.13, 0.08, 3.5], [-3.6 + i * 0.13, 0.08, 4.35], 0.06, "slate", { sides: 8 });
  k.cone(-1.9, 2.2);
  k.cone(1.75, 1.2);
  k.cone(2.05, 0.2, 0.9);
  k.put(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), "sand", { x: 1.3, z: -3.5, scale: [0.85, 0.5, 0.7], fine: false });
  k.person(-3.2, 0.95, 0.4, "brass");
  k.person(-2.4, 0.4, 3.0, "brass", "stand", 1.1);
  k.person(-1.7, 0.4, 0.2, "brass", "stand", 2.1);
  k.person(1.0, -0.1, -1.2, "ink");
  k.person(2.2, 2.5, 0.6, "magenta");
  k.person(1.9, 3.2, -1.4, "ivory");
  k.person(-0.9, 3.5, 1.2, "deep");
  k.person(3.0, -1.2, 2.7, "ivory");
}

/** 11. Barista: cangkir sebesar rumah. */
export function barista(k) {
  k.rod(4.55, 0.16, "wood", { sides: 72 });
  k.rod(4.35, 0.03, "#dcb588", { y: 0.16, sides: 72 });
  for (let i = -4; i < 5; i++) { const w = Math.sqrt(4.3 ** 2 - (i * 0.92) ** 2); if (w > 0.3) k.box(w * 2, 0.004, 0.025, "oak", { y: 0.19, z: i * 0.92, fine: false }); }
  k.at(-1.05, 0.19, 0.75, 0, () => {
    k.lathe([[0.001, 0], [1.3, 0], [1.5, 0.08], [2.5, 0.28], [2.62, 0.36], [2.5, 0.36], [1.5, 0.18], [0.001, 0.16]], "white", { sides: 64, fine: false });
    k.lathe([[0.001, 0.16], [1.0, 0.16], [1.06, 0.34], [1.5, 0.78], [1.86, 1.5], [1.94, 2.2], [1.86, 2.24], [1.78, 2.2], [1.7, 1.5], [1.35, 0.85], [0.001, 0.6]], "white", { sides: 64, fine: false });
    k.lathe([[1.875, 1.62], [1.93, 1.62], [1.955, 1.86], [1.9, 1.86]], "magenta", { sides: 64, fine: false });
    k.rod(1.8, 0.05, "coffee", { y: 1.92, sides: 56, fine: false });
    k.ring(0.52, 0.13, "white", { x: -2.2, y: 1.42, flat: false, sides: 30, round: 10, fine: false });
    k.mark("coffee", 0, 1.98, 0);
    // Tangga kecil ke bibir cangkir
    for (const s of [-0.17, 0.17]) k.bar([1.5 + s * 0.72, 0.28, 2.0 - s * 0.7], [1.2 + s * 0.7, 2.5, 1.42 - s * 0.7], 0.035, "oak", { square: true });
    for (let i = 1; i < 9; i++) { const f = i / 9; k.bar([1.5 - 0.122 - f * 0.3, 0.28 + f * 2.2, 2.0 + 0.12 - f * 0.58], [1.5 + 0.122 - f * 0.3, 0.28 + f * 2.2, 2.0 - 0.12 - f * 0.58], 0.022, "oak"); }
  });
  // Mesin espresso
  k.at(2.15, 0.19, -2.05, -0.34, () => {
    k.box(3.3, 0.3, 1.9, "ink", { round: 0.08 });
    k.box(3.1, 0.06, 1.0, "slate", { y: 0.3, z: 0.35 });
    k.box(3.3, 1.3, 0.8, "ivory", { y: 0.3, z: -0.52, round: 0.08 });
    k.box(3.3, 0.86, 1.9, "ivory", { y: 1.6, round: 0.12 });
    k.box(3.34, 0.12, 1.94, "brass", { y: 1.92, round: 0.04 });
    for (const x of [-0.8, 0.6]) {
      k.rod(0.3, 0.3, "slate", { x, y: 1.32, z: 0.5, sides: 24 });
      k.rod(0.25, 0.14, "ink", { x, y: 1.2, z: 0.5, sides: 24 });
      k.bar([x, 1.27, 0.7], [x, 1.2, 1.5], 0.07, "oak", { sides: 10 });
      k.lathe([[0.001, 0], [0.14, 0], [0.2, 0.2], [0.21, 0.28], [0.17, 0.28], [0.001, 0.12]], "white", { x, y: 0.36, z: 0.5, sides: 20, fine: false });
    }
    k.rod(0.22, 0.05, "white", { x: -0.1, y: 2.06, z: 0.96, tilt: PI / 2, center: true, sides: 24 });
    k.rod(0.25, 0.03, "brass", { x: -0.1, y: 2.06, z: 0.94, tilt: PI / 2, center: true, sides: 24 });
    for (const x of [-1.2, -0.95, 0.95, 1.2]) k.rod(0.07, 0.05, x > 1 ? "magenta" : "ink", { x, y: 2.06, z: 0.97, tilt: PI / 2, center: true, sides: 14, glow: x > 1 ? 0.9 : 0 });
    k.pipe([[1.35, 1.6, 0.7], [1.5, 1.4, 0.95], [1.52, 0.9, 1.05], [1.45, 0.5, 1.0]], 0.04, "slate", { sides: 8 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if (i + j !== 3) k.lathe([[0.001, 0], [0.13, 0], [0.19, 0.24], [0.16, 0.24], [0.001, 0.06]], j ? "white" : "bone", { x: -1.2 + i * 0.58, y: 2.46, z: -0.3 + j * 0.5, sides: 18, fine: false });
  });
  // Karung biji kopi
  k.at(-3.0, 0.19, -2.0, 0.4, () => {
    k.lathe([[0.001, 0], [0.7, 0], [0.86, 0.3], [0.8, 0.95], [0.62, 1.22], [0.72, 1.4], [0.6, 1.42], [0.5, 1.2], [0.001, 1.16]], "sand", { sides: 28, fine: false });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i); k.ball(0.11, "coffee", { x: Math.cos(a) * r, y: 1.22, z: Math.sin(a) * r, sides: 8, turn: a, scale: [1.3, 0.7, 0.9] }); }
  });
  for (const [x, z, a] of [[-2.3, -1.2, 0.3], [-1.9, -1.7, 1.4], [-3.4, -0.9, 2.2], [-2.7, -0.8, 0.9], [-1.5, -2.3, 2.8]]) k.ball(0.16, "coffee", { x, y: 0.29, z, sides: 12, turn: a, scale: [1.35, 0.72, 0.95] });
  // Gula batu, sendok, teko susu
  k.box(0.62, 0.62, 0.62, "white", { x: 2.3, y: 0.19, z: 1.7, turn: 0.3, round: 0.05 });
  k.box(0.62, 0.62, 0.62, "white", { x: 3.0, y: 0.19, z: 1.35, turn: -0.2, round: 0.05 });
  k.box(0.6, 0.6, 0.6, "white", { x: 2.62, y: 0.81, z: 1.52, turn: 0.7, round: 0.05 });
  k.at(1.5, 0.22, 3.15, -0.35, () => { k.box(2.1, 0.06, 0.15, "slate", { x: 0.9, round: 0.03 }); k.ball(0.4, "slate", { x: -0.4, y: 0.03, sides: 20, scale: [1.3, 0.22, 0.8] }); });
  k.lathe([[0.001, 0], [0.52, 0], [0.56, 0.3], [0.44, 0.85], [0.46, 1.12], [0.4, 1.12], [0.38, 0.85], [0.001, 0.8]], "stone", { x: -0.35, y: 0.19, z: -2.75, sides: 32, fine: false });
  k.ring(0.24, 0.05, "stone", { x: -0.93, y: 0.78, z: -2.75, flat: false, sides: 20, fine: false });
  k.person(0.33, 2.0, -2.4, "magenta", "stand", 2.62);
  k.person(2.36, 1.76, 0.5, "ink", "sit", 0.81);
  k.person(2.7, 1.5, -0.3, "sage", "sit", 1.41);
  k.person(3.4, 2.3, -1.2, "ivory", "stand", 0.19);
  k.person(2.4, -0.2, 2.9, "ivory", "stand", 0.19);
  k.person(1.4, 0.2, 2.3, "deep", "walk", 0.19);
  k.person(-3.5, 2.0, 0.9, "wood", "stand", 0.19);
  k.person(-1.2, -2.1, 2.2, "ink", "stand", 0.19);
}

const hex = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos((i * PI) / 3 + PI / 6) * r, Math.sin((i * PI) / 3 + PI / 6) * r]);
/** Siluet bidak orang di papan permainan. */
function meeple() {
  const s = new THREE.Shape();
  s.moveTo(-0.62, 0).lineTo(-0.16, 0).quadraticCurveTo(0, 0.36, 0.16, 0).lineTo(0.62, 0);
  s.bezierCurveTo(0.62, 0.34, 0.36, 0.5, 0.34, 0.66).bezierCurveTo(0.56, 0.68, 0.8, 0.72, 0.8, 0.92).bezierCurveTo(0.8, 1.12, 0.4, 1.14, 0.28, 1.18);
  s.bezierCurveTo(0.42, 1.66, -0.42, 1.66, -0.28, 1.18).bezierCurveTo(-0.4, 1.14, -0.8, 1.12, -0.8, 0.92).bezierCurveTo(-0.8, 0.72, -0.56, 0.68, -0.34, 0.66);
  s.bezierCurveTo(-0.36, 0.5, -0.62, 0.34, -0.62, 0);
  return s;
}

/** 10. Game master: papan permainan di atas papan permainan. */
export function gamemaster(k) {
  k.slab([[-4.4, -4.4], [4.4, -4.4], [4.4, 4.4], [-4.4, 4.4]], 0.08, "pine", { bevel: 0.03 });
  const land = [["moss", 0.3], ["sand", 0.22], ["water", 0.12], ["stone", 0.42], ["wood", 0.26], ["sage", 0.34], ["sand", 0.22], ["water", 0.12], ["rose", 0.24], ["moss", 0.3]];
  [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87], [1.5, 0.87], [-1.5, -0.87], [1.5, -0.87]].forEach(([a, b], i) => {
    k.at(-1.0 + a * 1.62, 0.08, -0.55 + b * 1.62, 0, () => {
      k.slab(hex(0.9), land[i][1], land[i][0], { bevel: 0.03 });
      if (land[i][0] === "moss") for (const [x, z] of [[-0.3, 0.1], [0.25, -0.2], [0.1, 0.35]]) k.rod(0.17, 0.5, "pine", { x, y: land[i][1], z, top: 0.01, sides: 10 });
      if (land[i][0] === "stone") { k.rod(0.45, 0.62, "bone", { y: 0.42, top: 0.02, sides: 5, x: -0.1 }); k.rod(0.3, 0.4, "white", { y: 0.42, top: 0.02, sides: 5, x: 0.35, z: 0.2 }); }
      if (land[i][0] === "sage") { k.box(0.34, 0.26, 0.3, "white", { y: 0.34 }); k.put(new THREE.ConeGeometry(0.32, 0.26, 4).rotateY(PI / 4), "magenta", { y: 0.73 }); }
      k.mark("hex", 0, land[i][1], 0);
    });
  });
  const dice = (name, x, z, s, turn) => {
    k.moving(name, x, 0.08 + s / 2, z, () => k.at(0, 0, 0, turn, () => {
      k.box(s, s, s, name === "die1" ? "white" : "magenta", { center: true, round: s * 0.13, steps: 3 });
      const dot = name === "die1" ? "ink" : "white";
      const o = s / 2 + 0.002, q = s * 0.25, r = s * 0.085;
      const pip = (p, face) => { const g = new THREE.CylinderGeometry(r, r, 0.012, 14); if (face === "x") g.rotateZ(PI / 2); if (face === "z") g.rotateX(PI / 2); k.put(g, dot, { x: p[0], y: p[1], z: p[2], fine: false }); };
      pip([0, o, 0], "y");
      for (const [a, b] of [[-q, -q], [q, q], [-q, q], [q, -q], [-q, 0], [q, 0]]) pip([a, -o, b], "y");
      for (const [a, b] of [[-q, -q], [q, q]]) pip([a, b, o], "z");
      for (const [a, b] of [[-q, -q], [q, q], [-q, q], [q, -q], [0, 0]]) pip([a, b, -o], "z");
      for (const [a, b] of [[-q, -q], [q, q], [0, 0]]) pip([o, a, b], "x");
      for (const [a, b] of [[-q, -q], [q, q], [-q, q], [q, -q]]) pip([-o, a, b], "x");
    }));
  };
  dice("die1", 2.35, 2.35, 1.3, 0.5);
  dice("die2", 3.55, 0.75, 1.1, -0.3);
  const m = meeple();
  for (const [x, z, a, c, s] of [[-3.3, 2.6, 0.5, "magenta", 1], [-2.1, 3.3, 0.1, "water", 1], [-0.7, 3.4, -0.3, "brass", 1], [-3.7, 1.0, 0.9, "ivory", 0.9]]) k.plate(m, 0.5, c, { x, y: 0.08, z, turn: a, bevel: 0.05, scale: s, curve: 8 });
  // Kartu, buku aturan, jam pasir
  k.at(2.9, 0.08, -2.2, -0.3, () => {
    for (let i = 0; i < 9; i++) k.box(1.15, 0.045, 1.6, i % 2 ? "white" : "bone", { y: i * 0.05, turn: k.between(-0.03, 0.03), fine: i === 8 || i === 0 });
    k.box(0.95, 0.02, 1.4, "magenta", { y: 0.45 });
    k.plate([[0, -0.3], [0.22, 0], [0, 0.3], [-0.22, 0]], 0.02, "white", { y: 0.475, tilt: -PI / 2 });
    [-0.45, 0, 0.45].forEach((a, i) => k.box(0.85, 0.03, 1.2, "white", { x: -1.3 + i * 0.32, y: 0.01 + i * 0.03, z: 1.15 - Math.abs(a) * 0.2, turn: -a }));
  });
  k.at(-3.35, 0.08, -3.2, 0.5, () => {
    for (const y of [0, 1.62]) k.rod(0.58, 0.12, "oak", { y, sides: 28 });
    for (let i = 0; i < 3; i++) k.rod(0.05, 1.5, "oak", { x: Math.cos(i * 2.09 + 0.5) * 0.48, y: 0.12, z: Math.sin(i * 2.09 + 0.5) * 0.48, sides: 8 });
    k.lathe([[0.001, 0.12], [0.4, 0.14], [0.4, 0.4], [0.06, 0.86], [0.4, 1.34], [0.4, 1.6], [0.001, 1.62]], "#d8e6e3", { sides: 28, fine: false });
  });
  // Lampu gantung di atas meja
  k.pipe([[4.1, 0.08, -4.05], [4.1, 3.6, -4.05], [3.5, 5.3, -3.4], [1.6, 5.75, -1.9], [0.2, 5.35, -0.8]], 0.06, "ink", { sides: 8, steps: 40 });
  k.rod(0.5, 0.12, "ink", { x: 4.1, y: 0.08, z: -4.05, sides: 24 });
  k.lathe([[0.16, 0.95], [0.3, 0.9], [0.95, 0.12], [1.0, 0], [0.94, 0], [0.26, 0.82], [0.12, 0.9]], "magenta", { x: 0.2, y: 4.3, z: -0.8, sides: 36, fine: false });
  k.ball(0.26, "#ffe3ac", { x: 0.2, y: 4.5, z: -0.8, sides: 16, glow: 2.6, power: 22 });
  k.person(2.9, -1.9, 0.6, "magenta", "stand", 0.55);
  k.person(0.9, 1.9, 2.5, "ivory", "stand", 0.08);
  k.person(-1.0, -0.4, 0.4, "ink", "stand", 0.38);
  k.person(0.6, -0.5, 1.4, "brass", "stand", 0.3);
  k.person(-0.2, 1.9, -0.8, "deep", "walk", 0.08);
  k.person(1.3, 3.6, 2.9, "sage", "stand", 0.08);
  k.person(3.4, 3.2, -2.2, "white", "stand", 0.08);
  k.person(-2.6, 0.9, 0.3, "wood", "stand", 0.3);
}

/** 9. Situs Mentoring UMN 2024: layar raksasa yang dirakit bersama. */
export function website(k) {
  k.slab([[-4.5, -3.9], [4.5, -3.9], [4.5, 1.1], [-4.5, 1.1]], 0.05, "bone", { bevel: 0.02 });
  k.at(-0.25, 0.05, -2.5, 0, () => {
    k.box(2.6, 0.18, 1.6, "stone", { round: 0.08 });
    k.box(0.6, 1.2, 0.3, "stone", { y: 0.1, z: -0.3 });
    k.box(6.5, 4.5, 0.34, "ink", { y: 0.95, round: 0.16, steps: 3 });
    k.box(6.16, 0.42, 0.05, "ivory", { y: 4.85, z: 0.17 });
    for (const [i, c] of [[0, "magenta"], [1, "brass"], [2, "moss"]]) k.rod(0.085, 0.03, c, { x: -2.85 + i * 0.26, y: 5.06, z: 0.2, tilt: PI / 2, center: true, sides: 16 });
    k.box(3.6, 0.2, 0.03, "white", { x: 0.2, y: 4.96, z: 0.19, round: 0.015 });
    k.box(6.16, 3.7, 0.04, "#cfd4f4", { y: 1.12, z: 0.165, glow: 0.62 });
    k.mark("screen", 0, 1.12 + 1.85, 0.2);
    // Perancah dan tangga
    for (const x of [3.5, 4.35]) for (const z of [0.35, 1.0]) k.rod(0.035, 4.9, "slate", { x, z, sides: 6 });
    for (const y of [1.3, 2.7, 4.1]) { k.box(1.05, 0.06, 0.8, "wood", { x: 3.92, y, z: 0.67 }); for (const z of [0.35, 1.0]) k.bar([3.5, y + 0.45, z], [4.35, y + 0.45, z], 0.022, "slate"); }
    for (let i = 0; i < 3; i++) k.bar([3.5, 0.2 + i * 1.4, 1.0], [4.35, 1.3 + i * 1.4, 1.0], 0.018, "slate");
  });
  // Papan ketik
  k.at(-0.9, 0, 2.75, 0, () => {
    k.box(6.6, 0.24, 2.7, "ivory", { round: 0.1 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) {
      if (r === 3 && i > 2 && i < 8) continue;
      const hot = (r === 1 && i === 10) || (r === 0 && i === 0);
      if (r === 1 && i === 10) { k.moving("enter", -2.95 + i * 0.59, 0.24, -0.93 + r * 0.62, () => k.box(0.5, 0.26, 0.52, "magenta", { round: 0.06 })); continue; }
      k.box(0.5, 0.2 + (hot ? 0.02 : 0), 0.52, hot ? "magenta" : (i + r) % 6 === 0 ? "bone" : "white", { x: -2.95 + i * 0.59, y: 0.24, z: -0.93 + r * 0.62, round: 0.05, steps: 1 });
    }
    k.box(2.86, 0.2, 0.52, "white", { x: 0, y: 0.24, z: 0.93, round: 0.05, steps: 1 });
  });
  k.at(3.75, 0, 2.9, 0.15, () => {
    k.put(new THREE.SphereGeometry(1, 28, 16, 0, PI * 2, 0, PI / 2), "ivory", { scale: [0.62, 0.5, 0.95], fine: false });
    k.box(0.08, 0.1, 0.34, "magenta", { y: 0.44, z: -0.36, round: 0.03 });
    k.pipe([[0, 0.12, -0.9], [0.1, 0.06, -1.5], [-0.5, 0.06, -2.2], [-0.2, 0.06, -3.0], [-1.2, 0.06, -3.9]], 0.05, "slate", { sides: 7 });
  });
  k.tree(-4.1, 0.3, 0.8, "layer");
  k.lamp(-4.3, 1.9, 1.7);
  k.person(3.7, -1.85, -2.6, "brass", "stand", 1.42);
  k.person(3.55, -1.8, -2.4, "ink", "stand", 2.82);
  k.person(2.7, 0.2, -2.7, "magenta");
  k.person(0.6, 0.35, 3.0, "ivory");
  k.person(-0.2, 0.1, 3.3, "sage");
  k.person(-1.0, 0.45, 2.8, "ink");
  k.person(-2.0, 0.25, 3.0, "wood");
  k.person(-2.3, 2.45, 2.6, "deep", "stand", 0.46);
  k.person(-3.1, 0.6, 2.4, "white", "walk");
  k.person(1.5, 0.5, 3.3, "deep");
}
