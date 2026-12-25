/* Petak kampus dan acara: 8, 7, 6, 5, 4, 3, 2, 1. */
import { THREE } from "../kit.mjs";

const PI = Math.PI;

/** Softbox di atas tiang. */
function softbox(k, x, z, turn, h = 2.9) {
  k.at(x, 0, z, turn, () => {
    for (let i = 0; i < 3; i++) k.bar([Math.cos(i * 2.09) * 0.5, 0, Math.sin(i * 2.09) * 0.5], [0, 0.7, 0], 0.025, "ink");
    k.rod(0.035, h - 0.2, "ink", { y: 0.3, sides: 6 });
    k.at(0, h, 0.1, [0.32, 0, 0], () => {
      k.put(new THREE.CylinderGeometry(0.86, 0.3, 0.6, 4, 1).rotateY(PI / 4).rotateX(PI / 2), "ink", {});
      k.box(1.12, 1.12, 0.04, "#fff3dc", { y: -0.56, z: 0.31, glow: 1.5 });
    });
  });
}
/** Kamera di atas tripod, moncongnya menghadap +z. */
function tripod(k, x, z, turn, s = 1) {
  k.at(x, 0, z, turn, () => {
    for (let i = 0; i < 3; i++) k.bar([Math.cos(i * 2.09 + 0.5) * 0.4, 0, Math.sin(i * 2.09 + 0.5) * 0.4], [0, 0.95, 0], 0.03, "ink");
    k.box(0.5, 0.36, 0.3, "ink", { y: 0.94, round: 0.05 });
    k.rod(0.13, 0.3, "slate", { y: 1.12, z: 0.26, tilt: PI / 2, center: true, sides: 18 });
    k.box(0.2, 0.1, 0.18, "slate", { y: 1.3 });
  }, s);
}

/** 8. PPIF: foto bersama. */
export function ppif(k) {
  // Latar kertas yang melengkung ke lantai
  const sweep = new THREE.Shape();
  sweep.moveTo(-3.9, 4.6).lineTo(-3.9, 1.6).quadraticCurveTo(-3.9, 0.06, -2.4, 0.06).lineTo(1.5, 0.06).lineTo(1.5, 0).lineTo(-2.45, 0).quadraticCurveTo(-3.98, 0, -3.98, 1.6).lineTo(-3.98, 4.6);
  k.plate(sweep, 7.2, "#b9d3d6", { turn: -PI / 2, x: 0, fine: false, curve: 14 });
  k.bar([-3.8, 4.62, -3.94], [3.8, 4.62, -3.94], 0.09, "wood", { sides: 12 });
  for (const s of [-3.75, 3.75]) { k.rod(0.05, 4.7, "ink", { x: s, z: -3.94, sides: 8 }); k.box(0.7, 0.06, 0.7, "ink", { x: s, z: -3.94 }); }
  // Undakan
  for (let i = 0; i < 3; i++) k.box(5.6 - i * 0.1, 0.42, 0.72, i % 2 ? "ivory" : "white", { y: 0.06 + 0, z: -1.05 - i * 0.72, scale: [1, i + 1, 1] });
  const colors = ["ivory", "sage", "ink", "magenta", "white", "deep", "wood", "brass"];
  for (let i = 0; i < 7; i++) k.person(-2.45 + i * 0.82, -0.25, 0, colors[(i * 3) % 8], "pose", 0.06);
  for (let i = 0; i < 6; i++) k.person(-2.05 + i * 0.82, -1.05, 0, colors[(i * 5 + 1) % 8], "pose", 0.48);
  for (let i = 0; i < 6; i++) k.person(-2.1 + i * 0.84, -1.77, 0, colors[(i * 3 + 2) % 8], "pose", 0.9);
  for (let i = 0; i < 5; i++) k.person(-1.7 + i * 0.85, -2.49, 0, colors[(i * 5 + 4) % 8], "pose", 1.32);
  softbox(k, -3.95, 1.3, 2.35);
  softbox(k, 3.95, 1.3, -2.35);
  tripod(k, 0.35, 3.35, PI, 1.25);
  k.person(0.35, 4.15, PI, "magenta", "photo");
  k.person(-1.4, 3.6, 2.6, "ink");
  // Penanda bingkai di udara
  k.moving("finder", 0, 1.75, 0.75, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(0.8, 0.07, 0.07, "magenta", { x: a * 2.75, y: b * 1.65, center: true }); k.box(0.07, 0.7, 0.07, "magenta", { x: a * 3.12, y: b * 1.335, center: true }); }
  });
  k.crate(-3.7, 0, 3.5, 0.6, "slate", 0.3);
  k.crate(-3.0, 0, 3.8, 0.45, "stone", -0.2);
  k.bench(2.9, 3.5, -0.4);
  k.pipe([[3.9, 0.04, 1.6], [3.4, 0.04, 2.6], [1.8, 0.04, 2.7], [0.8, 0.04, 3.2]], 0.03, "ink", { fine: false });
  k.mark("flash", 0.35, 1.5, 3.0);
}

/** 7. UMN Documentation: kamera yang jadi gedung. */
export function documentation(k) {
  k.at(-0.55, 0, -0.95, 0.24, () => {
    k.box(5.4, 0.14, 2.9, "stone", { round: 0.05 });
    k.box(5.0, 3.05, 1.9, "ivory", { y: 0.14, round: 0.2, steps: 3 });
    k.box(5.03, 1.75, 1.93, "ink", { y: 0.62, round: 0.12 });
    k.plate([[-1.0, 0], [1.0, 0], [0.72, 0.62], [0.5, 0.78], [-0.5, 0.78], [-0.72, 0.62]], 1.35, "ivory", { y: 3.17, bevel: 0.05 });
    k.box(0.8, 0.5, 0.06, "ink", { y: 3.24, z: 0.68, round: 0.02 });
    k.rod(0.44, 0.3, "slate", { x: -1.75, y: 3.18, sides: 30 });
    for (let i = 0; i < 16; i++) k.box(0.05, 0.24, 0.05, "ink", { x: -1.75 + Math.cos((i / 16) * PI * 2) * 0.44, y: 3.2, z: Math.sin((i / 16) * PI * 2) * 0.44, fine: false });
    k.rod(0.36, 0.2, "slate", { x: 1.75, y: 3.18, sides: 28 });
    k.moving("shutter", 1.75, 3.38, 0, () => k.rod(0.24, 0.16, "magenta", { sides: 26 }));
    // Lensa
    const lens = (r, z, d, c, o = {}) => k.rod(r, d, c, { y: 1.55, z: z + d / 2, tilt: PI / 2, center: true, sides: 48, ...o });
    lens(1.34, 0.95, 0.16, "slate");
    lens(1.22, 1.1, 0.72, "ink");
    for (let i = 0; i < 30; i++) { const a = (i / 30) * PI * 2; k.box(0.1, 0.05, 0.46, "coal", { x: Math.cos(a) * 1.22, y: 1.55 + Math.sin(a) * 1.22, z: 1.44, roll: a + PI / 2, center: true, fine: false }); }
    lens(1.3, 1.82, 0.34, "slate");
    lens(1.32, 1.92, 0.08, "magenta");
    lens(1.12, 2.1, 0.08, "coal");
    k.put(new THREE.SphereGeometry(1.35, 40, 14, 0, PI * 2, 0, 0.92).rotateX(PI / 2), "deep", { y: 1.55, z: 1.36, fine: false });
    k.ball(0.2, "#e4f3f6", { x: -0.42, y: 2.0, z: 2.54, sides: 14, scale: [1.2, 0.8, 0.3], glow: 0.4, fine: false });
    // Pintu dan jendela, karena ada yang tinggal di dalamnya
    k.box(0.62, 1.06, 0.06, "wood", { x: -2.0, y: 0.14, z: 0.97 });
    k.box(0.46, 0.4, 0.05, "glass", { x: -2.0, y: 0.7, z: 1.0, glow: 0.9 });
    for (const x of [1.72, 2.16]) k.window(x, 1.05, 0.98, 0.28, 0.4, { glow: 0.95, frame: "slate" });
    k.window(-2.0, 1.72, 0.98, 0.5, 0.32, { glow: 0.95, frame: "slate" });
    for (const s of [-1, 1]) k.ring(0.16, 0.035, "slate", { x: s * 2.52, y: 2.72, flat: false, turn: PI / 2, sides: 18 });
    k.mark("flash", 0, 3.6, 0.8);
  });
  // Tali kamera jadi jalan
  k.pipe([[-3.25, 2.55, -0.4], [-4.0, 1.3, 0.2], [-4.1, 0.14, 1.4], [-3.2, 0.09, 2.7], [-1.6, 0.09, 3.0], [-0.2, 0.09, 3.7]], 0.09, "magenta", { sides: 8, steps: 54, fine: false });
  // Papan clapper
  k.at(3.35, 0, -2.6, -0.45, () => {
    k.box(2.1, 1.45, 0.14, "ink", { round: 0.04 });
    for (let i = 0; i < 3; i++) k.box(1.8, 0.035, 0.02, "white", { y: 0.35 + i * 0.36, z: 0.08 });
    k.box(0.035, 0.7, 0.02, "white", { x: -0.2, y: 0.36, z: 0.08 });
    k.moving("clap", -1.0, 1.5, 0, () => { k.box(2.1, 0.26, 0.14, "white", { x: 1.0 }); for (let i = 0; i < 4; i++) k.plate([[0, 0], [0.26, 0], [0.42, 0.26], [0.16, 0.26]], 0.16, "ink", { x: 0.12 + i * 0.5 }); });
    k.box(2.1, 0.06, 0.16, "white", { y: 1.44 });
  });
  // Kursi sutradara, operator, mikrofon
  k.at(2.95, 0, 0.9, -0.7, () => {
    for (const s of [-0.3, 0.3]) { k.bar([s, 0, 0.25], [s, 0.62, -0.25], 0.03, "wood"); k.bar([s, 0, -0.25], [s, 0.62, 0.25], 0.03, "wood"); k.bar([s, 0.62, -0.25], [s, 1.15, -0.27], 0.03, "wood"); }
    k.box(0.62, 0.05, 0.5, "magenta", { y: 0.6 });
    k.box(0.62, 0.28, 0.04, "magenta", { y: 0.86, z: -0.27 });
  });
  tripod(k, 2.3, 2.9, 2.5, 1.1);
  k.person(1.95, 3.5, 2.5, "ink", "photo");
  k.person(0.8, 3.35, 3.0, "magenta");
  k.person(3.55, 2.1, -2.4, "sage");
  k.person(-2.35, 2.05, 0.6, "ivory", "pose");
  k.person(-1.6, 2.25, 0.3, "deep", "pose");
  k.person(-3.7, 3.7, 1.1, "wood", "walk");
  k.person(3.9, -0.6, -1.0, "ivory");
  k.tree(-4.0, -3.7, 0.9, "layer");
  k.tree(-3.2, -4.1, 0.7, "layer");
  k.lamp(4.3, 3.8, 1.8);
}

/** 6. Jakarta Fair 2023: stan ikan olahan, gapura, lampu. */
export function fair(k) {
  k.slab([[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5]], 0.03, "#ece2c9", { bevel: 0.01 });
  // Stan utama
  k.at(-0.35, 0.03, -1.95, 0.1, () => {
    k.box(4.3, 0.2, 2.9, "wood");
    k.box(4.1, 2.5, 0.14, "white", { y: 0.2, z: -1.36 });
    for (const s of [-1, 1]) k.box(0.14, 2.5, 2.2, "ivory", { x: s * 2.0, y: 0.2, z: -0.3 });
    k.box(4.4, 0.2, 2.9, "white", { y: 2.7, round: 0.05 });
    k.box(4.4, 0.62, 0.16, "deep", { y: 2.82, z: 1.4, round: 0.04 });
    k.box(2.9, 0.3, 0.05, "#fff3da", { y: 2.98, z: 1.5, glow: 1.1 });
    k.awning(0, 2.72, 1.42, 4.4, 0.85, "deep", "white", 11, 0.3);
    k.box(3.7, 0.95, 0.6, "bone", { y: 0.2, z: 0.95 });
    k.box(3.86, 0.1, 0.72, "wood", { y: 1.15, z: 0.95 });
    for (let i = 0; i < 6; i++) k.box(0.4, 0.3, 0.3, ["magenta", "water", "brass"][i % 3], { x: -1.5 + i * 0.6, y: 1.25, z: 0.95 });
    for (let r = 0; r < 2; r++) { k.box(3.6, 0.06, 0.4, "wood", { y: 1.1 + r * 0.62, z: -1.1 }); for (let i = 0; i < 9; i++) k.box(0.26, 0.36, 0.2, ["water", "white", "magenta", "sand"][(i + r) % 4], { x: -1.6 + i * 0.4, y: 1.16 + r * 0.62, z: -1.1, fine: false }); }
    k.box(3.4, 0.05, 0.2, "#ffeec6", { y: 2.62, z: -0.2, glow: 1.6 });
    k.person(-0.9, 0.35, 0, "deep", "stand", 0.2);
    k.person(0.8, 0.35, 0, "deep", "stand", 0.2);
  });
  k.moving("fish", -0.35, 3.95, -1.95, () => {
    k.rod(0.07, 0.75, "ink", { y: -1.15, sides: 8 });
    k.ball(1, "water", { sides: 30, scale: [1.6, 0.78, 0.46], fine: false });
    k.ball(1, "white", { y: -0.14, sides: 26, scale: [1.42, 0.64, 0.47], fine: false });
    k.plate([[-1.35, 0], [-2.3, 0.72], [-2.06, 0], [-2.3, -0.72]], 0.16, "magenta", { bevel: 0.04 });
    k.plate([[-0.5, 0.6], [0.45, 0.68], [0.0, 1.2], [-0.75, 1.02]], 0.12, "magenta", { bevel: 0.03 });
    for (const s of [-1, 1]) { k.ball(0.15, "white", { x: 1.02, y: 0.18, z: s * 0.31, sides: 14 }); k.ball(0.09, "ink", { x: 1.08, y: 0.19, z: s * 0.4, sides: 12 }); k.plate([[0, 0], [-0.62, -0.42], [-0.5, 0.06]], 0.05, "magenta", { x: 0.2, y: -0.12, z: s * 0.46, turn: s * 0.35 }); }
  });
  k.tent(-3.6, 0.5, 0.82, "rose", 0.2);
  k.tent(3.55, -2.7, 0.86, "white", -0.2);
  k.tent(3.7, -0.3, 0.8, "water", 0.1);
  // Gapura berlampu
  k.at(0.1, 0.03, 3.2, 0, () => {
    for (const s of [-1, 1]) { k.box(0.5, 3.1, 0.5, "magenta", { x: s * 2.5, round: 0.05 }); k.box(0.7, 0.16, 0.7, "white", { x: s * 2.5 }); }
    const arch = new THREE.Shape();
    arch.absarc(0, 0, 2.78, 0, PI, false).absarc(0, 0, 2.2, PI, 0, true);
    k.plate(arch, 0.34, "white", { y: 2.6, scale: [1, 0.55, 1], curve: 26, bevel: 0.03 });
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * PI; k.ball(0.085, "#ffe2a6", { x: Math.cos(a) * 2.5, y: 2.6 + Math.sin(a) * 2.5 * 0.55, z: 0.2, sides: 10, glow: 2.2, power: 3, fine: false }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.ball(0.075, "#ffe2a6", { x: s * 2.5, y: 0.5 + i * 0.42, z: 0.28, sides: 8, glow: 2, power: 2, fine: false });
  });
  // Untaian lampu
  const string = (a, b, sag, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]); } k.pipe(p, 0.015, "ink", { sides: 4, fine: false, steps: n * 2 }); p.forEach((q, i) => i && i < n && k.ball(0.07, ["#ffe2a6", "#ffd0dd", "#d6f0f5"][i % 3], { x: q[0], y: q[1] - 0.07, z: q[2], sides: 8, glow: 1.6, power: 6, fine: false })); };
  k.rod(0.05, 3.7, "ink", { x: -4.25, z: -1.4, sides: 8 });
  k.rod(0.05, 3.7, "ink", { x: 4.3, z: 1.5, sides: 8 });
  string([-4.25, 3.6, -1.4], [-2.4, 3.2, 3.2], 0.7, 9);
  string([4.3, 3.6, 1.5], [2.6, 3.2, 3.2], 0.3, 5);
  string([4.3, 3.6, 1.5], [1.9, 3.3, -1.2], 0.6, 8);
  // Gerobak
  k.at(-3.2, 0.03, 2.6, 0.7, () => { k.box(1.3, 0.62, 0.7, "white", { y: 0.42, round: 0.04 }); k.box(1.36, 0.08, 0.76, "magenta", { y: 1.0 }); for (const s of [-0.4, 0.4]) k.rod(0.26, 0.07, "ink", { x: s, y: 0.26, z: 0.38, tilt: PI / 2, center: true, sides: 18 }); for (const s of [-0.58, 0.58]) k.rod(0.025, 0.9, "ink", { x: s, y: 1.0, sides: 6 }); k.awning(0, 1.98, -0.42, 1.36, 0.9, "magenta", "white", 5, 0.14); });
  k.moving("balloons", 2.5, 0.05, 1.9, () => { [["magenta", 0, 2.5, 0], ["water", 0.34, 2.15, 0.12], ["brass", -0.32, 2.2, -0.06], ["white", 0.06, 1.95, 0.3], ["rose", -0.1, 2.72, -0.3]].forEach(([c, x, y, z]) => { k.ball(0.29, c, { x, y, z, sides: 16, scale: [1, 1.18, 1], fine: false }); k.bar([x, y - 0.32, z], [0, 0.8, 0], 0.008, "ink"); }); });
  const who = ["ivory", "ink", "sage", "wood", "deep", "white", "magenta", "brass"];
  [[2.5, 1.55, 2.8], [1.2, 0.6, 3], [0.3, 0.35, 3.2], [-0.8, 0.7, 2.9], [-1.9, 1.5, 2.4], [0.6, 2.3, 3.1], [-0.6, 3.0, 3.0], [1.0, 4.0, 3.2], [-1.0, 4.1, 2.8], [3.0, 3.4, -1.9], [-2.5, 3.4, 0.6], [2.7, -0.6, 1.2], [-3.4, -0.8, 1.9], [1.9, 1.0, 2.6]].forEach(([x, z, a], i) => k.person(x, z, a, who[(i * 3) % 8], i % 3 === 0 ? "walk" : "stand", 0.03));
  k.mark("sky", 0, 7.5, -2);
}

/** 5. UMN Radio Active 2023: panggung dan stan. */
export function stage(k) {
  k.at(0, 0, -2.35, 0, () => {
    k.box(7.6, 0.75, 3.5, "ink", { round: 0.04 });
    k.box(7.4, 0.05, 3.3, "slate", { y: 0.75 });
    for (let i = 0; i < 13; i++) k.box(0.42, 0.5, 0.03, i % 2 ? "slate" : "coal", { x: -3.42 + i * 0.57, y: 0.12, z: 1.76, fine: false });
    // Layar LED bermotif batang spektrum
    k.box(5.6, 2.9, 0.16, "coal", { y: 1.0, z: -1.45 });
    [0.5, 0.9, 1.5, 2.1, 1.3, 1.8, 2.5, 2.0, 1.2, 1.7, 2.3, 1.4, 0.8, 1.1, 0.6].forEach((h, i) => k.box(0.26, h, 0.05, i % 3 === 1 ? "#f3a9c4" : i % 3 ? "#bfe6ef" : "#fff2d6", { x: -2.45 + i * 0.35, y: 1.14, z: -1.35, glow: 1.5 }));
    // Rangka
    for (const x of [-3.95, 3.95]) for (const z of [-1.4, 1.5]) {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.bar([x + a * 0.15, 0, z + b * 0.15], [x + a * 0.15, 5.1, z + b * 0.15], 0.025, "stone", { square: true });
      for (let i = 0; i < 8; i++) { k.bar([x - 0.15, i * 0.62, z + 0.15], [x + 0.15, (i + 1) * 0.62, z + 0.15], 0.014, "stone"); k.bar([x + 0.15, i * 0.62, z + 0.15], [x + 0.15, (i + 1) * 0.62, z - 0.15], 0.014, "stone"); }
    }
    for (const z of [-1.4, 1.5]) { for (const y of [4.75, 5.05]) for (const e of [-0.13, 0.13]) k.bar([-4.1, y, z + e], [4.1, y, z + e], 0.024, "stone", { square: true }); for (let i = 0; i < 20; i++) k.bar([-4.0 + i * 0.4, 4.75, z + 0.13], [-3.6 + i * 0.4, 5.05, z + 0.13], 0.013, "stone"); }
    for (const x of [-3.95, 3.95]) for (const y of [4.75, 5.05]) k.bar([x, y, -1.4], [x, y, 1.5], 0.024, "stone", { square: true });
    k.box(8.4, 0.09, 3.6, "ivory", { y: 5.16 });
    for (let i = 0; i < 6; i++) { const x = -3 + i * 1.2; k.box(0.2, 0.12, 0.16, "ink", { x, y: 4.62, z: 1.5 }); k.rod(0.13, 0.32, "ink", { x, y: 4.3, z: 1.52, sides: 14, tilt: 0.35 }); k.mark("beam", x, 4.3, 1.55); }
    // Pengeras suara, alat musik
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.box(0.95, 0.82, 0.8, "coal", { x: s * 3.0, y: 0.8 + i * 0.86, z: 0.9, round: 0.05 }); k.rod(0.28, 0.04, "slate", { x: s * 3.0, y: 1.2 + i * 0.86, z: 1.31, tilt: PI / 2, center: true, sides: 20 }); k.rod(0.12, 0.05, "stone", { x: s * 3.0, y: 1.2 + i * 0.86, z: 1.32, tilt: PI / 2, center: true, sides: 14 }); }
    k.rod(0.36, 0.42, "magenta", { x: 0.1, y: 1.16, z: -0.6, tilt: PI / 2, center: true, sides: 26 });
    for (const [x, z, r, y] of [[-0.42, -0.4, 0.2, 1.2], [0.6, -0.4, 0.22, 1.1], [0.1, -0.95, 0.18, 1.34]]) { k.rod(r, 0.2, "white", { x, y, z, sides: 20 }); k.rod(0.02, y - 0.78, "slate", { x, y: 0.8, z, sides: 5 }); }
    for (const [x, z] of [[-0.75, -0.75], [0.95, -0.75]]) { k.rod(0.3, 0.015, "brass", { x, y: 1.75, z, sides: 24, tilt: 0.15 }); k.rod(0.015, 0.95, "slate", { x, y: 0.8, z, sides: 5 }); }
    k.rod(0.02, 0.8, "slate", { x: 0.1, y: 0.8, z: 0.95, sides: 6 });
    k.ball(0.07, "ink", { x: 0.1, y: 1.65, z: 0.95, sides: 10 });
    k.box(1.0, 0.08, 0.34, "white", { x: -1.7, y: 1.3, z: 0.2, turn: 0.25 });
    for (const s of [-0.35, 0.35]) k.rod(0.025, 0.5, "slate", { x: -1.7 + s, y: 0.8, z: 0.2, sides: 5 });
    k.person(0.1, 0.6, 0, "magenta", "dance", 0.8);
    k.person(0.1, -1.15, 0, "ivory", "dance", 0.8);
    k.person(-1.75, -0.2, 0.2, "brass", "dance", 0.8);
    k.person(1.6, 0.5, -0.2, "deep", "dance", 0.8);
  });
  // Pagar pembatas dan penonton
  for (let i = 0; i < 7; i++) { const x = -3.3 + i * 1.1; k.bar([x - 0.5, 0.55, 0.05], [x + 0.5, 0.55, 0.05], 0.025, "stone"); k.bar([x - 0.5, 0.12, 0.05], [x + 0.5, 0.12, 0.05], 0.02, "stone"); for (let j = 0; j < 5; j++) k.bar([x - 0.5 + j * 0.25, 0, 0.05], [x - 0.5 + j * 0.25, 0.55, 0.05], 0.014, "stone"); }
  const who = ["ivory", "ink", "sage", "wood", "deep", "white", "magenta", "brass", "ivory", "white"];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - (r % 2); i++) k.person(-2.6 + i * 0.86 + (r % 2) * 0.43 + k.between(-0.1, 0.1), 0.62 + r * 0.62 + k.between(-0.08, 0.08), PI + k.between(-0.3, 0.3), who[(i * 3 + r * 7) % 10], "dance");
  k.tent(-3.65, 3.55, 0.78, "magenta", 0.15);
  k.tent(3.65, 3.55, 0.78, "white", -0.15);
  // Meja operator
  k.at(1.2, 0, 3.75, PI, () => { k.box(1.7, 0.5, 0.6, "ink"); k.box(1.5, 0.07, 0.5, "slate", { y: 0.52, tilt: 0.14 }); for (let i = 0; i < 8; i++) k.box(0.05, 0.06, 0.1, i % 3 ? "white" : "magenta", { x: -0.6 + i * 0.17, y: 0.58, z: 0.02 }); });
  k.person(1.2, 4.35, PI, "ink", "stand");
  k.lamp(-4.4, 1.6, 2.2);
}

/** 4. Mentoring UMN 2023: gerbang, pos jaga, dan barisan yang rapi. */
export function security(k) {
  k.slab([[-0.9, -4.7], [2.3, -4.7], [2.3, 4.7], [-0.9, 4.7]], 0.03, "stone");
  for (let i = 0; i < 8; i++) k.box(0.08, 0.02, 0.55, "white", { x: 0.7, y: 0.03, z: -4 + i * 1.15 });
  // Gerbang
  k.at(0.7, 0, -1.6, 0, () => {
    for (const s of [-1, 1]) { k.box(0.8, 4.0, 0.8, "ivory", { x: s * 2.15, round: 0.04 }); k.box(0.96, 0.24, 0.96, "stone", { x: s * 2.15 }); for (let i = 0; i < 5; i++) k.box(0.84, 0.05, 0.84, "bone", { x: s * 2.15, y: 0.7 + i * 0.62 }); }
    k.box(5.5, 0.62, 0.9, "white", { y: 4.0, round: 0.05 });
    k.box(5.1, 0.14, 0.7, "magenta", { y: 4.62 });
    k.box(2.8, 0.26, 0.06, "#fff1d4", { y: 4.18, z: 0.46, glow: 1.2 });
  });
  // Pos jaga
  k.at(-2.75, 0, 0.35, 0.12, () => {
    k.box(1.9, 0.16, 1.9, "stone");
    k.box(1.6, 1.9, 1.6, "white", { y: 0.16 });
    k.window(0, 0.86, 0.81, 1.1, 0.8, { split: 2, glow: 1.2 });
    k.box(0.05, 0.8, 1.0, "glass", { x: 0.81, y: 0.86, glow: 1.2 });
    k.box(2.1, 0.14, 2.1, "magenta", { y: 2.06, round: 0.04 });
    k.rod(0.16, 0.2, "#ffd9a0", { y: 2.2, sides: 16, glow: 1.6 });
  });
  // Palang
  k.at(-1.25, 0, 1.5, 0, () => k.box(0.42, 1.0, 0.42, "ink", { round: 0.04 }));
  k.moving("arm", -1.25, 0.86, 1.72, () => { for (let i = 0; i < 9; i++) k.box(0.42, 0.13, 0.09, i % 2 ? "white" : "magenta", { x: 0.2 + i * 0.42 - 0.0, y: -0.065 }); k.box(0.5, 0.24, 0.14, "ink", { x: -0.3, y: -0.12 }); });
  k.box(0.14, 0.86, 0.14, "ink", { x: 2.62, z: 1.72 });
  // Walkie-talkie raksasa
  k.at(3.55, 0, -3.35, -0.35, () => {
    k.box(1.5, 0.12, 1.1, "stone");
    k.box(1.15, 2.5, 0.62, "ink", { y: 0.12, round: 0.12, steps: 3 });
    k.rod(0.13, 1.7, "coal", { x: 0.36, y: 2.6, top: 0.08, sides: 14 });
    k.rod(0.14, 0.22, "magenta", { x: -0.3, y: 2.6, sides: 18 });
    k.box(0.78, 0.46, 0.04, "#cfe6d2", { y: 1.86, z: 0.31, glow: 0.9 });
    for (let i = 0; i < 5; i++) k.box(0.7, 0.05, 0.04, "slate", { y: 0.42 + i * 0.13, z: 0.31 });
    for (let i = 0; i < 6; i++) k.rod(0.07, 0.04, "stone", { x: -0.24 + (i % 3) * 0.24, y: 1.42 - Math.floor(i / 3) * 0.2, z: 0.32, tilt: PI / 2, center: true, sides: 12 });
    k.box(0.08, 0.6, 0.2, "magenta", { x: -0.6, y: 1.3 });
  });
  // Jalur antre berkelok
  const post = (x, z) => { k.rod(0.14, 0.04, "ink", { x, z, sides: 16 }); k.rod(0.03, 0.72, "brass", { x, z, sides: 8 }); k.ball(0.055, "brass", { x, y: 0.75, z, sides: 10 }); };
  const rope = (a, b) => k.pipe([[a[0], 0.66, a[1]], [(a[0] + b[0]) / 2, 0.5, (a[1] + b[1]) / 2], [b[0], 0.66, b[1]]], 0.025, "magenta", { sides: 6, steps: 10, fine: false });
  for (const z of [0.4, 1.4, 2.4, 3.4]) { for (const x of [3.0, 3.75, 4.5]) post(x, z); rope([3.0, z], [3.75, z]); rope([3.75, z], [4.5, z]); }
  const line = [[3.3, 4.0], [3.95, 3.95], [4.5, 3.7]];
  for (const z of [2.9, 1.9, 0.9]) for (let i = 0; i < 3; i++) line.push([3.1 + (z === 1.9 ? i : 2 - i) * 0.62, z]);
  const who = ["ivory", "sage", "ink", "wood", "deep", "white", "brass"];
  line.forEach(([x, z], i) => k.person(x, z, z === 1.9 ? PI / 2 : z > 3.5 ? -PI / 2 : -PI / 2, who[i % 7], "queue"));
  k.person(-0.45, 2.35, 0.2, "magenta");
  k.person(2.45, 2.6, 1.6, "magenta");
  k.person(-2.75, 1.9, 0.4, "ink", "walk");
  k.cone(-0.6, 3.6);
  k.cone(2.0, 3.6);
  k.cone(-0.6, 4.3);
  k.cone(2.0, 4.3);
  k.tree(-3.9, -2.4, 1.05);
  k.tree(-2.7, -3.4, 0.9);
  k.tree(-4.0, 3.2, 0.95);
  k.bush(-3.1, 3.9, 1.2);
  k.bush(-2.5, 3.6, 0.9);
  k.bench(-2.9, 2.9, 0.15);
  k.lamp(-1.45, -3.6, 2.3);
}

/** 3. Social Is Me: lingkar berbagi di sekitar cahaya, dan pita teal. */
export function sim(k) {
  k.rod(4.0, 0.06, "bone", { sides: 80 });
  k.rod(3.3, 0.05, "white", { y: 0.06, sides: 72 });
  k.rod(1.2, 0.06, "bone", { y: 0.11, sides: 48 });
  // Lentera di tengah
  k.at(0, 0.17, 0, 0, () => {
    k.rod(0.42, 0.1, "oak", { sides: 28 });
    k.rod(0.34, 0.78, "#ffe9c4", { y: 0.1, sides: 28, glow: 1.7, power: 2.4 });
    for (let i = 0; i < 6; i++) k.rod(0.025, 0.8, "oak", { x: Math.cos(i * 1.047) * 0.36, y: 0.1, z: Math.sin(i * 1.047) * 0.36, sides: 6 });
    k.rod(0.44, 0.1, "oak", { y: 0.88, sides: 28 });
    k.ring(0.16, 0.022, "oak", { y: 1.12, flat: false, sides: 18 });
    k.mark("lantern", 0, 0.6, 0);
  });
  const who = ["ivory", "sage", "wood", "deep", "white", "ink", "rose", "sage", "ivory", "brass"];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2 + 0.3;
    if (i === 2) continue;
    k.at(Math.sin(a) * 2.35, 0.11, Math.cos(a) * 2.35, a + PI, () => {
      k.box(0.58, 0.05, 0.54, "wood", { y: 0.36 });
      k.box(0.58, 0.5, 0.05, "wood", { y: 0.41, z: -0.25 });
      for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [0.24, 0.22], [-0.24, 0.22]]) k.rod(0.025, 0.36, "ink", { x, z, sides: 5 });
      if (i !== 7) k.person(0, 0.04, 0, who[i], "sit", 0.42);
    });
  }
  // Pita teal, lambang kepedulian pada penyintas kekerasan seksual
  k.at(-2.35, 0, -3.3, 0.5, () => {
    k.rod(0.95, 0.24, "white", { sides: 40 });
    const strip = (points) => { const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))); const w = 0.23, n = 44, pos = [], idx = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n); const q = new THREE.Vector3(-t.y, t.x, 0).normalize().multiplyScalar(w); for (const z of [-0.05, 0.05]) for (const s of [-1, 1]) pos.push(p.x + q.x * s, p.y + q.y * s, p.z + z); if (i) { const a = (i - 1) * 4, b = i * 4; idx.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2, a + 1, a, b, a + 1, b, b + 1, a + 3, a + 1, b + 1, a + 3, b + 1, b + 3, a, a + 2, b + 2, a, b + 2, b); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const flat = g.toNonIndexed(); flat.computeVertexNormals(); return flat; };
    k.put(strip([[-0.78, 0.2, 0.07], [-0.2, 1.35, 0.07], [0.42, 2.4, 0.03], [0.4, 3.1, 0], [0, 3.42, 0], [-0.4, 3.1, 0], [-0.42, 2.4, -0.03], [0.2, 1.35, -0.07], [0.78, 0.2, -0.07]]), "#2f8f8b", { fine: false });
  });
  // Kotak alat dan pengeras suara: bagian saya di acara ini
  k.at(2.95, 0, -2.9, -0.5, () => {
    for (const [x, y, z, w, h, t] of [[0, 0, 0, 1.3, 0.8, 0], [0.1, 0.84, 0, 1.0, 0.5, 0.12], [1.15, 0, 0.35, 0.7, 0.6, 0.3]]) { k.box(w, h, 0.8, "ink", { x, y: y + 0.04, z, turn: t, round: 0.04 }); for (const s of [-1, 1]) k.box(0.05, h + 0.03, 0.84, "stone", { x: x + s * w * 0.36, y: y + 0.03, z, turn: t }); }
    k.rod(0.36, 0.1, "magenta", { x: -1.05, y: 0.34, z: 0.2, tilt: PI / 2, center: true, sides: 26 });
    k.rod(0.2, 0.3, "slate", { x: -1.05, y: 0.34, z: 0.2, tilt: PI / 2, center: true, sides: 20 });
  });
  k.at(3.75, 0, 0.6, -1.4, () => { for (let i = 0; i < 3; i++) k.bar([Math.cos(i * 2.09) * 0.42, 0, Math.sin(i * 2.09) * 0.42], [0, 0.62, 0], 0.025, "ink"); k.rod(0.03, 1.3, "ink", { y: 0.3, sides: 6 }); k.box(0.52, 0.8, 0.46, "ink", { y: 1.55, round: 0.05 }); k.rod(0.17, 0.03, "slate", { y: 1.8, z: 0.24, tilt: PI / 2, center: true, sides: 20 }); });
  k.person(3.15, -1.55, -1.0, "magenta");
  k.person(-3.6, 1.5, 1.4, "ink");
  for (const [x, z, s] of [[-4.1, -1.3, 1.1], [-4.0, 3.4, 1.0], [-2.9, 4.2, 0.85], [4.1, 3.3, 1.05], [3.1, 4.2, 0.85], [0.6, -4.25, 0.9], [-0.5, -4.1, 0.75]]) k.tree(x, z, s);
  k.bush(-3.4, 3.9, 1);
  k.bush(3.7, 3.9, 1);
}

/** 2. UMN Radio: menara, ruang siar, dan mixer raksasa. */
export function radio(k) {
  k.at(-2.2, 0, -2.35, 0, () => {
    k.box(4.4, 0.14, 3.7, "bone");
    k.box(4.0, 2.0, 3.2, "ivory", { y: 0.14, round: 0.1 });
    k.box(4.24, 0.18, 3.44, "wood", { y: 2.14, round: 0.05 });
    k.window(-0.72, 0.62, 1.61, 1.9, 1.0, { split: 3, glow: 1.1, frame: "ink" });
    k.box(0.7, 1.42, 0.06, "wood", { x: 1.25, y: 0.14, z: 1.62 });
    k.box(0.9, 0.3, 0.12, "#ff9dbd", { x: 1.25, y: 1.66, z: 1.66, glow: 2.4 });
    k.at(-1.1, 2.32, -0.5, 0.6, () => { k.rod(0.06, 0.5, "slate", { sides: 8 }); k.at(0, 0.62, 0, [-0.9, 0, 0], () => { k.lathe([[0.001, 0], [0.32, 0.05], [0.62, 0.2], [0.66, 0.24], [0.6, 0.24], [0.3, 0.1], [0.001, 0.06]], "white", { sides: 32, fine: false }); k.bar([0, 0.05, 0], [0, 0.55, 0], 0.02, "ink"); k.ball(0.06, "magenta", { y: 0.56, sides: 10 }); }); });
    k.box(0.8, 0.4, 0.7, "stone", { x: 0.9, y: 2.32, z: -0.6 });
  });
  // Menara
  k.at(2.65, 0, -2.7, 0.3, () => {
    k.box(2.0, 0.2, 2.0, "stone");
    const h = 7.4;
    const leg = (i, y) => { const r = 0.82 * (1 - y / h) + 0.09; const a = (i * PI * 2) / 3; return [Math.cos(a) * r, 0.2 + y, Math.sin(a) * r]; };
    for (let i = 0; i < 3; i++) { k.bar(leg(i, 0), leg(i, h), 0.045, i % 1 ? "white" : "magenta"); }
    for (let j = 0; j < 11; j++) for (let i = 0; i < 3; i++) { const y = (j / 11) * h, y2 = ((j + 1) / 11) * h; k.bar(leg(i, y2), leg((i + 1) % 3, y2), 0.022, "ink"); k.bar(leg(i, y), leg((i + 1) % 3, y2), 0.016, "slate"); }
    for (const y of [2.6, 5.0]) { k.rod(0.5 - y * 0.03, 0.06, "white", { y: 0.2 + y, sides: 20 }); }
    for (let i = 0; i < 3; i++) k.rod(0.2, 0.34, "white", { x: Math.cos(i * 2.09 + 1) * 0.34, y: 5.4, z: Math.sin(i * 2.09 + 1) * 0.34, sides: 16, tilt: 0 });
    k.rod(0.03, 1.1, "ink", { y: 0.2 + h, sides: 8 });
    k.ball(0.15, "#ff9dbd", { y: 1.35 + h, sides: 16, glow: 3 });
    k.mark("signal", 0, 1.35 + h, 0);
  });
  // Mixer
  k.at(-0.55, 0, 2.35, 0, () => {
    k.plate([[-1.35, 0], [1.35, 0], [1.35, 0.42], [-1.35, 1.0]], 7.0, "ink", { turn: -PI / 2, bevel: 0.05 });
    const top = (x, s, fn) => { const y = 0.42 + ((1.35 + s) / 2.7) * 0.58; k.at(x, y + 0.01, -s, [0.212, 0, 0], fn); };
    for (let i = 0; i < 8; i++) {
      const x = -3.05 + i * 0.62;
      for (let j = 0; j < 3; j++) top(x, 1.02 - j * 0.34, () => { k.rod(0.12, 0.13, ["white", "water", "brass"][j], { sides: 18, top: 0.1 }); k.box(0.02, 0.03, 0.1, "ink", { y: 0.12, z: 0.04 }); });
      top(x, -0.52, () => { k.box(0.05, 0.012, 1.25, "coal", { z: 0 }); for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) k.box(0.22, 0.006, 0.012, "slate", { z: s, fine: false }); });
      const s = -0.52; const y = 0.42 + ((1.35 + s) / 2.7) * 0.58;
      k.moving(`fader${i}`, x, y + 0.03, -s, () => k.at(0, 0, 0, [0.212, 0, 0], () => { k.box(0.3, 0.16, 0.2, i === 3 ? "magenta" : "white", { round: 0.03 }); k.box(0.3, 0.02, 0.025, "ink", { y: 0.155 }); }));
    }
    for (const [i, x] of [2.35, 2.35].entries()) top(x, 0.72 - i * 0.62, () => { k.box(1.35, 0.05, 0.52, "#fbe9c6", { round: 0.02, glow: 0.9 }); k.box(0.03, 0.02, 0.36, "magenta", { y: 0.05, z: 0.02, turn: 0.5 - i * 0.9 }); });
    top(2.35, -0.66, () => { for (let i = 0; i < 4; i++) k.box(0.24, 0.08, 0.24, i === 0 ? "#ff9dbd" : "stone", { x: -0.5 + i * 0.33, round: 0.03, glow: i === 0 ? 1.4 : 0 }); });
  });
  // Headphone
  k.at(3.75, 0.0, 1.35, -0.55, () => k.at(0, 0, 0, [0, 0, 0], () => {
    k.ring(0.98, 0.09, "ink", { y: 0.62, flat: false, arc: PI, sides: 32, round: 10, fine: false });
    k.ring(0.9, 0.05, "magenta", { y: 0.62, flat: false, arc: PI, sides: 32, round: 8, fine: false });
    for (const s of [-1, 1]) { k.rod(0.42, 0.24, "ink", { x: s * 0.94, y: 0.46, roll: PI / 2, center: true, sides: 30 }); k.rod(0.38, 0.16, "sand", { x: s * 0.78, y: 0.46, roll: PI / 2, center: true, sides: 30 }); }
  }));
  k.person(-2.9, 0.65, 0.2, "ivory");
  k.person(-0.9, 0.35, 0.1, "magenta");
  k.person(0.3, 0.55, -0.4, "ink");
  k.person(1.4, -1.2, 1.0, "deep", "walk");
  k.person(3.6, 3.3, -2.4, "sage");
  k.person(-4.25, 3.6, 1.2, "wood");
  k.tree(-4.2, 0.6, 0.9);
  k.tree(0.7, -3.9, 1.0, "layer");
  k.tree(4.2, -0.5, 0.8);
  k.lamp(0.55, -0.9, 2.0);
}

/** 1. UMN: menara oval, hutan acak, dan awan hujan dari skripsi. */
export function campus(k) {
  const tower = (x, z, rx, rz, floors, turn) => k.at(x, 0, z, turn, () => {
    k.put(new THREE.CylinderGeometry(1, 1, floors * 0.62, 56).translate(0, (floors * 0.62) / 2, 0), "glass", { y: 0.3, scale: [rx * 0.86, 1, rz * 0.86], glow: 0.36, fine: false });
    for (let i = 0; i < floors * 3; i++) {
      const t = i / (floors * 3 - 1), bulge = 0.9 + Math.sin(0.35 + t * 2.35) * 0.16;
      k.put(new THREE.CylinderGeometry(1, 1, 0.085, 56), i % 3 === 0 ? "white" : "ivory", { y: 0.36 + i * 0.2067, scale: [rx * bulge, 1, rz * bulge], fine: false });
    }
    k.put(new THREE.CylinderGeometry(1, 1, 0.16, 56), "white", { y: 0.42 + floors * 0.62, scale: [rx * 0.92, 1, rz * 0.92], fine: false });
  });
  k.box(6.4, 0.3, 4.3, "bone", { x: -1.1, z: -2.0, round: 0.04 });
  tower(-2.5, -2.4, 1.75, 1.2, 9, 0.35);
  tower(0.45, -2.85, 1.35, 0.98, 6, -0.3);
  k.at(-0.55, 0.3, -0.75, 0, () => { k.box(3.4, 0.95, 1.4, "ivory", { round: 0.04 }); for (let i = 0; i < 6; i++) k.window(-1.36 + i * 0.545, 0.14, 0.71, 0.42, 0.66, { glow: 0.9 }); k.box(3.6, 0.1, 1.6, "wood", { y: 0.95 }); });
  k.steps(-0.55, 0.15, 3.0, 2, 0.15, 0.3);
  // Topi toga
  k.at(-3.35, 0, 2.35, 0.55, () => {
    k.rod(0.62, 0.42, "ink", { top: 0.68, sides: 36 });
    k.box(1.9, 0.1, 1.9, "ink", { y: 0.44, turn: PI / 4, round: 0.03 });
    k.rod(0.09, 0.08, "magenta", { y: 0.54, sides: 14 });
    k.pipe([[0, 0.58, 0], [0.55, 0.58, 0.25], [1.05, 0.56, 0.42], [1.12, 0.2, 0.46]], 0.03, "magenta", { sides: 6, fine: false });
    k.rod(0.08, 0.26, "magenta", { x: 1.12, y: 0.0, z: 0.46, top: 0.05, sides: 10 });
  });
  // Pohon keputusan
  k.at(1.0, 0, 2.95, 0.15, () => {
    k.rod(0.75, 0.1, "white", { sides: 32 });
    const node = (x, y, d) => { k.ball(d === 0 ? 0.2 : d === 3 ? 0.13 : 0.16, d === 3 ? (x * 7 % 2 > 0 ? "water" : "magenta") : "brass", { x, y, sides: 14 }); if (d < 3) for (const s of [-1, 1]) { const nx = x + s * [0.86, 0.43, 0.21][d]; const ny = y + 0.72; k.bar([x, y, 0], [nx, ny, 0], 0.028, "brass"); node(nx, ny, d + 1); } };
    k.bar([0, 0.08, 0], [0, 0.7, 0], 0.05, "brass");
    node(0, 0.72, 0);
  });
  // Hutan acak
  const kinds = ["round", "pointy", "layer"];
  [[2.7, 0.4], [3.6, 1.0], [2.9, 1.7], [4.0, 2.2], [3.2, 2.9], [4.2, 3.5], [2.7, 3.9], [3.6, 4.2], [4.2, 0.0], [3.4, -0.6], [2.3, 1.0], [4.3, -1.2]].forEach(([x, z], i) => k.tree(x, z, k.between(0.75, 1.12), kinds[(i * 5) % 3]));
  k.moving("cloud", 3.0, 6.1, 1.3, () => { for (const [x, y, z, r] of [[0, 0, 0, 0.95], [0.95, -0.12, 0.1, 0.7], [-0.92, -0.16, 0, 0.66], [0.36, 0.42, -0.2, 0.7], [-0.4, 0.34, 0.2, 0.62], [1.55, -0.3, 0, 0.42], [-1.5, -0.32, 0.05, 0.4]]) k.ball(r, "white", { x, y, z, sides: 22, fine: false }); });
  k.mark("rain", 3.0, 5.6, 1.3);
  k.slab(new THREE.Shape().absellipse(-1.3, -3.1, 1.0, 0.62, 0, PI * 2), 0.04, "water", { curve: 30 });
  k.ring(1, 0.06, "white", { x: -1.3, y: 0.03, z: 3.1, scale: [1.04, 1, 0.66], sides: 48, fine: false });
  k.bench(-1.3, 4.1, 0);
  k.person(-0.8, 1.35, 0.3, "ivory", "walk");
  k.person(-1.7, 1.6, 0.9, "deep", "walk");
  k.person(0.2, 1.7, -0.7, "wood", "walk");
  k.person(-1.45, 4.12, 0, "sage", "sit", 0.31);
  k.person(-3.2, 3.95, 0.2, "magenta");
  k.person(1.9, 3.7, -1.2, "ink");
  k.person(1.95, 0.1, 1.0, "brass", "walk");
  k.lamp(-4.3, 0.6, 2.0);
}
