/* Dua belas petak kosong. */
import { THREE } from "../kit.mjs";
const PI = Math.PI;

const blob = (rx, rz, wobble, seed, x = 0, z = 0) => {
  const pts = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; const r = 1 + wobble * (Math.sin(a * 2 + seed) * 0.5 + Math.sin(a * 3 + seed * 2.3) * 0.35); pts.push(new THREE.Vector2(x + Math.cos(a) * rx * r, -(z + Math.sin(a) * rz * r))); }
  const s = new THREE.Shape();
  s.splineThru(pts.concat([pts[0]]));
  return s;
};
/** Bukit berlapis seperti model kontur. */
function hill(k, x, z, rx, rz, layers, seed, color = "sage") {
  for (let i = 0; i < layers; i++) { const f = 1 - i / (layers + 0.6); k.slab(blob(rx * f, rz * f, 0.16, seed + i * 0.13, x + i * 0.06, z - i * 0.05), 0.24, i % 2 ? color : "moss", { y: i * 0.24, bevel: 0.02, curve: 3, fine: false }); }
  return layers * 0.24;
}

/** Petak 14: patok ukur dan papan nama yang masih kosong. */
export function next(k) {
  k.slab([[-3.4, -3.4], [3.4, -3.4], [3.4, 3.4], [-3.4, 3.4]], 0.05, "#d9e2c8", { bevel: 0.02 });
  const c = [[-3.4, -3.4], [3.4, -3.4], [3.4, 3.4], [-3.4, 3.4]];
  c.forEach(([x, z], i) => {
    const [x2, z2] = c[(i + 1) % 4];
    k.box(0.12, 0.9, 0.12, "wood", { x, z });
    k.box(0.14, 0.14, 0.14, "magenta", { x, y: 0.78, z });
    k.bar([x, 0.66, z], [x2, 0.66, z2], 0.014, "magenta", { fine: false });
    for (let j = 1; j < 5; j++) k.plate([[0, 0], [0.13, -0.26], [-0.13, -0.26]], 0.012, "magenta", { x: x + ((x2 - x) * j) / 5, y: 0.66, z: z + ((z2 - z) * j) / 5, turn: i % 2 ? PI / 2 : 0, fine: false });
  });
  k.at(-0.6, 0.05, -2.1, 0.12, () => {
    for (const s of [-1.35, 1.35]) k.box(0.16, 2.9, 0.16, "wood", { x: s });
    k.box(3.5, 1.7, 0.16, "white", { y: 1.35, z: 0.08, round: 0.04 });
    k.box(3.7, 0.12, 0.3, "magenta", { y: 3.06, z: 0.06 });
  });
  k.mark("sign", -0.6, 2.25, -2.1);
  k.mark("park", 1.2, 0.97, 1.0);
  // Landasan kecil
  k.slab([[0.45, -0.7], [1.95, -0.7], [1.95, 3.3], [0.45, 3.3]], 0.012, "#cbd8b8", { y: 0.05, fine: false });
  for (let i = 0; i < 5; i++) k.box(0.09, 0.012, 0.42, "white", { x: 1.2, y: 0.06, z: -0.3 + i * 0.82, fine: false });
  k.at(-2.55, 0.05, 2.3, 0.7, () => { for (let a = 0; a < 3; a++) k.bar([Math.cos(a * 2.09) * 0.46, 0, Math.sin(a * 2.09) * 0.46], [0, 1.0, 0], 0.035, "wood"); k.box(0.36, 0.32, 0.28, "ink", { y: 0.98, round: 0.05 }); k.rod(0.09, 0.44, "brass", { y: 1.15, z: 0.12, tilt: PI / 2, center: true, sides: 14 }); });
  k.person(-1.9, 2.6, 0.7, "magenta", "wave", 0.05);
  k.person(-1.6, -0.9, 0.5, "ivory", "stand", 0.05);
  k.tree(-4.0, 0.6, 0.8);
  k.tree(4.15, -1.2, 0.9);
  k.bush(4.1, 2.6, 1.1);
}
export const open = {
  hillPines(k) { hill(k, -0.4, -0.5, 3.7, 3.4, 6, 1.2); for (const [x, z, s] of [[2.9, 2.7, 1], [3.5, 1.6, 0.8], [2.1, 3.5, 0.85], [-3.6, 3.4, 1.05], [-2.9, 4.0, 0.7], [3.9, 3.4, 0.7]]) k.tree(x, z, s, "pointy"); k.at(-0.05, 1.44, -0.75, 0, () => { k.tree(0, 0, 1.1, "pointy"); k.tree(0.75, 0.4, 0.75, "pointy"); }); k.flag(-0.9, 0.1, 2.3); k.person(1.9, 3.0, -2.4, "ivory", "walk"); },
  pond(k) { k.slab(blob(3.5, 2.7, 0.15, 0.7), 0.05, "water", { curve: 4, fine: false }); k.slab(blob(3.8, 3.0, 0.15, 0.7), 0.02, "sand", { curve: 4, fine: false }); for (let i = 0; i < 7; i++) k.box(0.62, 0.05, 0.3, "wood", { x: 2.3, y: 0.24, z: 3.2 - i * 0.36 }); for (const z of [2.0, 1.1]) for (const s of [-0.24, 0.24]) k.rod(0.04, 0.34, "oak", { x: 2.3 + s, z, sides: 6 }); for (const [x, z, a] of [[-1.2, 0.3, 0.4], [-0.5, 0.9, 0.9], [0.3, -0.8, -0.5]]) k.at(x, 0.05, z, a, () => { k.ball(0.2, "white", { y: 0.1, sides: 12, scale: [1.3, 0.8, 0.9] }); k.ball(0.1, "white", { x: 0.2, y: 0.28, sides: 10 }); k.rod(0.04, 0.1, "brass", { x: 0.32, y: 0.27, roll: -PI / 2, center: true, top: 0.01, sides: 8 }); }); k.person(2.3, 1.2, -1.2, "magenta", "sit", 0.28); for (const [x, z, s] of [[-4.0, -3.3, 1], [-3.2, -4.0, 0.8], [3.9, -3.5, 1.05], [-4.1, 3.6, 0.9]]) k.tree(x, z, s); k.bush(3.9, 3.6, 1.2); k.bush(-3.7, 2.9, 0.9); },
  forest(k) { const g = []; for (let i = 0; i < 200 && g.length < 19; i++) { const p = [k.between(-4.1, 4.1), k.between(-4.1, 4.1)]; if (Math.abs(p[0] - p[1] * 0.4) > 0.75 && g.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.35)) g.push(p); } g.forEach(([x, z], i) => k.tree(x, z, k.between(0.8, 1.25), i % 4 === 0 ? "round" : "layer")); k.person(-1.4, -3.6, 0.3, "ivory", "walk"); k.person(1.5, 3.8, 3.4, "wood", "walk"); },
  terraces(k) { for (let i = 0; i < 6; i++) { const f = 1 - i * 0.145; k.slab(blob(4.3 * f, 4.1 * f, 0.1, 2.4, 0.7 - i * 0.34, 0.5 - i * 0.4), 0.3, i % 2 ? "#b9cda5" : "sage", { y: i * 0.3, bevel: 0.02, curve: 3, fine: false }); k.slab(blob(3.98 * f, 3.78 * f, 0.1, 2.4, 0.7 - i * 0.34, 0.5 - i * 0.4), 0.02, "water", { y: i * 0.3 + 0.3, curve: 3, fine: false }); } k.at(-1.35, 1.82, -1.9, 0.3, () => { for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) k.rod(0.04, 0.6, "oak", { x: a, z: b, sides: 6 }); k.box(1, 0.06, 1, "wood", { y: 0.5 }); k.put(new THREE.ConeGeometry(0.92, 0.62, 4).rotateY(PI / 4), "sand", { y: 1.25 }); for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) k.rod(0.03, 0.5, "oak", { x: a, y: 0.5, z: b, sides: 6 }); }); k.person(2.6, 2.4, -1, "sand", "stand", 0.32); k.person(0.6, 3.1, 0.6, "white", "stand", 0.32); },
  river(k) { const s = new THREE.Shape(); s.moveTo(-5, 1.7).bezierCurveTo(-2, 2.4, -1, -0.8, 5, -0.4).lineTo(5, -2.6).bezierCurveTo(-0.4, -3.0, -2, 0.0, -5, -0.6); k.slab(s, 0.05, "water", { fine: false, curve: 24 }); k.at(0.1, 0, 0.62, 0.5, () => { const a = new THREE.Shape(); a.moveTo(-1.9, 0).quadraticCurveTo(0, 1.5, 1.9, 0).lineTo(2.2, 0).lineTo(2.2, 0.16).quadraticCurveTo(0, 1.95, -2.2, 0.16).lineTo(-2.2, 0); k.plate(a, 1.1, "wood", { turn: PI / 2, curve: 20 }); for (const s2 of [-0.52, 0.52]) for (let i = -3; i < 4; i++) k.rod(0.03, 0.5, "oak", { x: s2, y: 0.95 - i * i * 0.085, z: i * 0.56, sides: 6 }); }); for (const [x, z, t] of [[-3.6, -3.2, 1.1], [-2.4, -3.9, 0.9], [3.3, 3.2, 1.1], [4.1, 2.2, 0.8], [2.2, 4.0, 0.9], [-4.0, 3.9, 0.9], [0.6, -4.0, 0.8]]) k.tree(x, z, t); k.at(2.9, 0.05, 1.35, 0.15, () => { k.plate([[-0.7, 0.24], [-0.5, 0], [0.5, 0], [0.8, 0.28]], 0.46, "white", { bevel: 0.02 }); k.rod(0.025, 1.3, "wood", { y: 0.1, sides: 6 }); k.plate([[0.04, 0.3], [0.62, 0.34], [0.04, 1.32]], 0.02, "magenta"); }); k.person(-3.2, 2.9, 1.2, "deep", "walk"); },
  orchard(k) { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (i === 2 && j === 2) continue; k.tree(-3.5 + i * 1.75, -3.5 + j * 1.75, 0.82, "round", (i + j) % 3 ? "sage" : "moss"); } k.box(1.1, 0.5, 0.8, "wood", { y: 0.04, turn: 0.3 }); for (let i = 0; i < 9; i++) k.ball(0.14, "magenta", { x: k.between(-0.36, 0.36), y: 0.58, z: k.between(-0.24, 0.24), sides: 10 }); k.person(0.9, 0.7, -2, "wood"); },
  loneTree(k) { hill(k, 0.3, 0.2, 4.0, 3.6, 4, 3.3); k.at(0.4, 0.96, 0.0, 0, () => { k.rod(0.2, 1.7, "bark", { top: 0.13, sides: 10 }); k.bar([0, 1.4, 0], [0.7, 2.2, 0.2], 0.08, "bark"); k.bar([0, 1.4, 0], [-0.6, 2.1, -0.2], 0.08, "bark"); for (const [x, y, z, r] of [[0, 2.6, 0, 1.15], [0.95, 2.4, 0.2, 0.75], [-0.9, 2.35, -0.2, 0.78], [0.2, 3.2, -0.2, 0.75], [-0.2, 2.4, 0.8, 0.65]]) k.ball(r, "sage", { x, y, z, sides: 18, fine: false }); k.bar([0.86, 0.35, 0.5], [0.8, 2.0, 0.3], 0.014, "ink"); k.bar([1.3, 0.35, 0.46], [1.2, 2.0, 0.28], 0.014, "ink"); k.box(0.56, 0.05, 0.24, "wood", { x: 1.08, y: 0.33, z: 0.48 }); }); k.person(1.48, 0.48, 0.3, "magenta", "sit", 1.36); k.person(-1.5, 2.6, 0.8, "ivory", "stand", 0.26); },
  picnic(k) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.box(0.62, 0.02, 0.62, (i + j) % 2 ? "white" : "magenta", { x: -1.2 + i * 0.62, z: 0.5 + j * 0.62 }); k.box(0.6, 0.36, 0.42, "wood", { x: -0.3, y: 0.02, z: 1.5, turn: 0.4 }); k.person(-1.1, 1.3, 1.6, "ivory", "sit", 0.02); k.person(0.5, 1.7, -1.6, "deep", "sit", 0.02); k.person(2.7, -2.0, -0.6, "wood", "stand"); k.bar([2.8, 0.8, -2.0], [0.2, 5.2, -3.6], 0.008, "ink"); k.plate([[0, 0.7], [0.45, 0], [0, -0.95], [-0.45, 0]], 0.04, "magenta", { x: 0.2, y: 5.4, z: -3.6, roll: 0.4 }); for (const [x, z, s] of [[-3.7, -3.5, 1.15], [-2.8, -4.1, 0.85], [-4.1, -2.4, 0.8], [3.9, 3.7, 1.1], [3.0, 4.1, 0.8]]) k.tree(x, z, s); for (let i = 0; i < 16; i++) k.ball(0.06, i % 3 ? "white" : "brass", { x: k.between(-4.2, 4.2), y: 0.06, z: k.between(-1.8, 4.2), sides: 6, fine: false }); },
  grove(k) { for (const [x, z, s, t] of [[-3.3, -3.2, 1.2, "pointy"], [-1.9, -3.8, 0.95, "pointy"], [-3.9, -1.7, 0.9, "pointy"], [-2.4, -2.2, 1.05, "pointy"], [3.4, 3.3, 1.1, "round"], [2.2, 3.9, 0.85, "round"], [4.0, 2.0, 0.8, "round"]]) k.tree(x, z, s, t); k.at(1.2, 0, -1.2, -0.4, () => { k.put(new THREE.CylinderGeometry(1, 1, 2.0, 3, 1).rotateX(PI / 2).rotateZ(PI / 2 * 0 + PI), "brass", { y: 0.5, scale: [1.0, 1.0, 1] }); }); k.at(2.6, 0, 0.5, 0, () => { for (let i = 0; i < 6; i++) k.ball(0.13, "stone", { x: Math.cos(i) * 0.32, y: 0.06, z: Math.sin(i) * 0.32, sides: 8 }); k.rod(0.15, 0.42, "#ffcf8a", { y: 0.05, top: 0.01, sides: 10, glow: 2.4, power: 5 }); }); k.person(3.3, 0.9, -2, "ivory", "sit"); k.person(2.2, 1.3, 2.6, "ink", "sit"); },
  lake(k) { k.slab(blob(4.0, 3.5, 0.12, 4.1), 0.02, "sand", { curve: 4, fine: false }); k.slab(blob(3.7, 3.2, 0.12, 4.1), 0.05, "water", { curve: 4, fine: false }); k.at(0.4, 0.05, 0.2, 0.6, () => { k.plate([[-0.95, 0.3], [-0.7, 0], [0.7, 0], [1.1, 0.36]], 0.66, "ivory", { bevel: 0.03 }); k.rod(0.03, 2.0, "wood", { y: 0.1, sides: 6 }); k.plate([[0.06, 0.4], [0.95, 0.46], [0.06, 1.96]], 0.02, "magenta"); k.plate([[-0.06, 0.5], [-0.6, 0.52], [-0.06, 1.7]], 0.02, "white"); }); k.at(-2.0, 0, -1.6, 0, () => { k.slab(blob(1.0, 0.75, 0.1, 1), 0.2, "sage", { curve: 3, fine: false }); k.at(0, 0.2, 0, 0, () => k.tree(0, 0, 0.8)); }); for (const [x, z, s] of [[4.1, -4.0, 1], [-4.1, 3.9, 1], [4.1, 3.8, 0.8]]) k.tree(x, z, s, "layer"); k.person(3.9, 1.0, -1.4, "ivory"); },
  court(k) { k.slab([[-2.0, -3.7], [2.0, -3.7], [2.0, 3.7], [-2.0, 3.7]], 0.04, "moss"); const line = (x, z, w, d) => k.box(w, 0.012, d, "white", { x, y: 0.04, z, fine: false }); for (const x of [-1.85, -1.5, 1.5, 1.85]) line(x, 0, 0.05, 7.2); for (const z of [-3.6, -3.1, -1.1, 1.1, 3.1, 3.6]) line(0, z, 3.7, 0.05); line(0, -2.35, 0.05, 2.5); line(0, 2.35, 0.05, 2.5); for (const s of [-2.05, 2.05]) k.rod(0.05, 1.05, "ink", { x: s, sides: 8 }); k.box(4.1, 0.5, 0.02, "bone", { y: 0.5 }); k.box(4.1, 0.05, 0.03, "white", { y: 0.99 }); k.person(-0.5, -2.2, 0.1, "magenta", "dance", 0.04); k.person(0.5, 2.3, 3.0, "deep", "dance", 0.04); k.bench(3.2, 0, -PI / 2); k.person(3.2, 0.2, -PI / 2, "ivory", "sit", 0.31); for (const [x, z, s] of [[-3.6, -3.4, 1.1], [-3.9, 0.6, 0.95], [-3.3, 3.5, 1.0], [3.7, -3.6, 1.0], [3.9, 3.3, 0.9]]) k.tree(x, z, s); k.lamp(-2.9, -1.4, 2.4); },
};
