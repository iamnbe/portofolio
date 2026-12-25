/* Pesawat survei dan pilotnya. Kepala pilot memakai rumus karakter dari versi situs sebelumnya. Moncong menghadap +x. */
import { THREE } from "../kit.mjs";
const PI = Math.PI;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const smooth = (a, b, n) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };
const along = (pts, at) => { let i = 0; while (i < pts.length - 2 && at > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], at); };
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const HEAD = 2.1;

function sculpt(w, h, shape) {
  const g = new THREE.SphereGeometry(1, w, h).rotateY(PI / 2);
  const p = g.attributes.position, d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const q = shape(d.fromBufferAttribute(p, i).normalize()); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals();
  return g;
}
const skull = (d, grow = 1) => { const jaw = 1 + 0.13 * smooth(0, 0.7, -d.y); return v(d.x * jaw * 0.98, d.y * (d.y < 0 ? 0.95 : 1.02), d.z * 0.93 * (1 - 0.05 * smooth(0.3, 1, -d.y))).multiplyScalar(HEAD * grow); };
const onFace = (x, y, out = 0) => { const d = v(x / HEAD, y / HEAD, 0); d.z = Math.sqrt(Math.max(0, 1 - d.x * d.x - d.y * d.y)); return skull(d, 1 + out / HEAD); };
function hairCap() {
  const line = [[0, 0.62], [0.5, 0.6], [0.95, 0.4], [1.18, -0.02], [1.32, 0.0], [1.5, 0.24], [1.72, 0.2], [2, -0.36], [3.15, -0.5]];
  return sculpt(60, 38, (d) => {
    const angle = Math.atan2(d.x, d.z), edge = along(line, Math.abs(angle)), mask = smooth(edge - 0.05, edge + 0.06, d.y);
    const quiff = Math.exp(-((angle - 0.15) ** 2) / 0.9 - (d.y - 0.78) ** 2 / 0.07), groove = Math.sin(angle * 11 + d.y * 7) * 0.5;
    return skull(d.clone(), 1 - 0.09 * (1 - mask) + (0.075 + 0.13 * smooth(0.3, 1, d.y) + 0.13 * quiff + 0.016 * groove) * mask);
  });
}
function limb(points, from, to, power = 1, swell = 0, segments = 12, round = 10) {
  const curve = new THREE.CatmullRomCurve3(points), g = new THREE.TubeGeometry(curve, segments, 1, round), p = g.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const c = curve.getPointAt(i / segments), end = Math.sqrt(1 - Math.max(0, (i / segments - 0.9) / 0.1) ** 2);
    const r = (from + (to - from) * (i / segments) ** power + swell * Math.sin(PI * Math.min(1, (i / segments) * 1.15) ** 0.8)) * Math.max(0.02, end);
    for (let j = 0; j <= round; j++) { const n = i * (round + 1) + j; q.fromBufferAttribute(p, n).sub(c).multiplyScalar(r).add(c); p.setXYZ(n, q.x, q.y, q.z); }
  }
  g.computeVertexNormals();
  return g;
}

export function plane(k) {
  const o = { fine: false };
  // Badan pesawat
  const body = [[0.001, -2.55], [0.1, -2.5], [0.2, -2.1], [0.42, -1.1], [0.62, -0.2], [0.72, 0.6], [0.7, 1.2], [0.6, 1.55], [0.42, 1.72], [0.001, 1.74]];
  k.put(new THREE.LatheGeometry(body.map(([r, y]) => new THREE.Vector2(r, y)), 40).rotateZ(-PI / 2), "ivory", { ...o, scale: [1, 1.08, 1] });
  k.put(new THREE.CylinderGeometry(0.735, 0.725, 0.3, 40, 1, true).rotateZ(-PI / 2), "magenta", { ...o, x: 1.1, scale: [1, 1.08, 1] });
  k.put(new THREE.TorusGeometry(0.56, 0.1, 10, 36).rotateY(PI / 2), "slate", { ...o, x: 1.6 });
  // Sayap
  const wing = new THREE.Shape();
  wing.moveTo(-0.55, 0).lineTo(0.62, 0).lineTo(0.5, 2.7).quadraticCurveTo(0.44, 3.12, 0.05, 3.12).quadraticCurveTo(-0.38, 3.12, -0.4, 2.7).lineTo(-0.55, 0);
  for (const s of [-1, 1]) k.at(0.35, -0.3, s * 0.42, [s * -0.07, 0, 0], () => {
    const g = new THREE.ExtrudeGeometry(wing, { depth: 0.07, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(PI / 2);
    if (s < 0) g.applyMatrix4(new THREE.Matrix4().makeRotationX(PI)).translate(0, -0.07, 0);
    k.put(g, "ivory", o);
    k.box(0.86, 0.17, 0.34, "magenta", { x: 0.04, y: -0.12, z: s * 2.5 });
    k.box(0.16, 0.17, 1.5, "bone", { x: -0.42, y: -0.115, z: s * 1.4, fine: false });
  });
  // Ekor
  k.plate([[-2.55, 0], [-1.55, 0], [-2.05, 0.95], [-2.6, 1.05]], 0.09, "magenta", { y: 0.12, bevel: 0.02 });
  k.slab([[-2.5, -1.15], [-2.02, -1.05], [-1.7, 0], [-2.02, 1.05], [-2.5, 1.15], [-2.42, 0]], 0.08, "ivory", { y: 0.12, bevel: 0.02 });
  // Roda
  for (const s of [-1, 1]) { k.bar([0.75, -0.55, s * 0.4], [0.95, -1.15, s * 0.68], 0.05, "slate", { sides: 8 }); k.rod(0.27, 0.16, "ink", { x: 0.95, y: -1.2, z: s * 0.72, tilt: PI / 2, center: true, sides: 22 }); k.rod(0.11, 0.18, "brass", { x: 0.95, y: -1.2, z: s * 0.72, tilt: PI / 2, center: true, sides: 14 }); k.ball(0.32, "ivory", { x: 0.9, y: -1.06, z: s * 0.72, sides: 14, scale: [1.35, 0.6, 0.5], fine: false }); }
  // Kamera udara di perut pesawat
  k.box(0.7, 0.3, 0.5, "ink", { x: -0.2, y: -1.0, round: 0.06 });
  k.rod(0.17, 0.16, "slate", { x: -0.2, y: -1.12, sides: 20 });
  k.rod(0.13, 0.03, "deep", { x: -0.2, y: -1.14, sides: 18, glow: 0.4 });
  // Kokpit
  k.put(new THREE.TorusGeometry(0.5, 0.075, 10, 32).rotateX(PI / 2), "oak", { ...o, x: -0.32, y: 0.66, scale: [1.22, 1, 0.95], roll: 0.1 });
  k.put(new THREE.CylinderGeometry(0.56, 0.64, 0.42, 24, 1, true, PI * 0.18, PI * 0.64), "#cfe2df", { ...o, x: -0.24, y: 0.92, roll: -0.18 });
  k.ball(0.42, "ink", { x: -0.42, y: 0.72, sides: 18, scale: [0.85, 0.8, 1.2], fine: false });
  k.put(new THREE.TorusGeometry(0.26, 0.11, 10, 24).rotateX(PI / 2), "magenta", { ...o, x: -0.4, y: 1.02, roll: 0.12 });
  k.mark("scarf", -0.62, 1.04, 0.1);
  k.mark("lens", -0.2, -1.2, 0);
  // Kepala pilot
  k.moving("head", -0.38, 1.1, 0, () => k.at(0, 0.5, 0, PI / 2, () => {
    const add = (g, c, at, s) => k.put(g, c, { ...o, x: at?.x ?? 0, y: at?.y ?? 0, z: at?.z ?? 0, scale: s });
    const ball = (c, at, x, y = x, z = x, n = 14) => add(new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), c, at, [x, y, z]);
    add(sculpt(36, 26, (d) => skull(d)), "skin");
    add(hairCap(), "#191b1f");
    for (const [x, y, sweep, size] of [[-1.1, 1.18, -0.75, 0.22], [-0.78, 1.36, -0.2, 0.3], [-0.38, 1.44, 0.3, 0.36], [0.04, 1.46, 0.82, 0.38], [0.46, 1.42, 1.3, 0.36], [0.86, 1.28, 1.68, 0.3], [1.16, 1.1, 1.86, 0.2]]) { const r = onFace(x, y, -0.06); add(limb([r, v(x + (sweep - x) * 0.2, y + 0.5, r.z + 0.22), v(x + (sweep - x) * 0.62, y + 1.0, r.z - 0.12), v(sweep, y + 1.12, r.z - 0.95)], 0.1, 0.05, 1, size), "#191b1f"); }
    for (const s of [1, -1]) {
      ball("skin", v(s * 2.12, -0.16, -0.05), 0.26, 0.5, 0.36, 12);
      const e = onFace(s * 0.76, 0.02, 0.02);
      ball("#121416", e, 0.215, 0.3, 0.1);
      ball("#ffffff", v(e.x - 0.07, e.y + 0.11, e.z + 0.09), 0.075, 0.08, 0.03, 8);
      add(limb([onFace(s * 0.38, 0.7, 0.03), onFace(s * 0.82, 0.78, 0.05), onFace(s * 1.26, 0.6, 0.03)], 0.075, 0.045, 1, 0.045, 8, 7), "#191b1f");
      // Headset pilot
      k.put(new THREE.CylinderGeometry(0.66, 0.66, 0.34, 26).rotateZ(PI / 2), "ink", { ...o, x: s * 2.36, y: -0.1 });
      k.put(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 24).rotateZ(PI / 2), "magenta", { ...o, x: s * 2.4, y: -0.1 });
    }
    k.put(new THREE.TorusGeometry(2.46, 0.13, 8, 36, PI), "ink", { ...o, y: 0, z: -0.35 });
    k.pipe([[2.5, -0.4, 0.2], [2.3, -1.3, 1.2], [1.1, -1.45, 1.95]], 0.06, "ink", { ...o, sides: 6 });
    ball("ink", v(0.98, -1.42, 1.98), 0.17, 0.14, 0.14, 10);
    ball("#d6a98d", onFace(0, -0.38, 0.03), 0.23, 0.17, 0.2, 12);
    const smile = new THREE.Shape();
    smile.moveTo(-0.44, 0).quadraticCurveTo(0, -0.07, 0.44, 0).bezierCurveTo(0.4, -0.45, -0.4, -0.45, -0.44, 0);
    const m = onFace(0.06, -0.88, 0.02);
    k.put(new THREE.ExtrudeGeometry(smile, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 8 }).rotateX(0.42), "#2a1714", { ...o, x: m.x, y: m.y, z: m.z });
    k.put(new THREE.ShapeGeometry(new THREE.Shape([[-0.36, -0.035], [0, -0.06], [0.36, -0.035], [0.3, -0.13], [0, -0.17], [-0.3, -0.13]].map((p) => new THREE.Vector2(...p)))).rotateX(0.42), "#ffffff", { ...o, x: m.x, y: m.y + 0.02, z: m.z + 0.07 });
  }, 0.27));
  // Baling-baling
  k.moving("prop", 1.78, 0, 0, () => {
    k.lathe([[0.001, 0.42], [0.1, 0.36], [0.2, 0.2], [0.24, 0], [0.001, 0]], "magenta", { ...o, roll: -PI / 2, sides: 24 });
    const blade = new THREE.Shape();
    blade.moveTo(-0.06, 0.1).bezierCurveTo(-0.2, 0.6, -0.16, 1.2, -0.02, 1.34).bezierCurveTo(0.12, 1.3, 0.12, 0.6, 0.06, 0.1);
    for (const s of [0, PI]) k.at(0.1, 0, 0, [s, 0, 0], () => k.plate(blade, 0.05, "oak", { turn: PI / 2 + 0.35, curve: 6, bevel: 0.01 }));
  });
}
