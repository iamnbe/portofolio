/**
 * Menyusun semua petak, membuka permukaannya ke satu atlas, memanggang cahaya, lalu menulis
 * public/world/world.glb, public/world/light.webp, dan src/lib/world/layout.json.
 *
 *   node build.mjs                      semua petak, kualitas penuh
 *   node build.mjs --only p13,p12 --size 1024 --rays 36 --out /tmp/w/world
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { C, Kit, roundedSquare, THREE } from "./kit.mjs";
import { alfamart, alfamidi, barista, gamemaster, website } from "./plots/work.mjs";
import { campus, documentation, fair, ppif, radio, security, sim, stage } from "./plots/campus.mjs";
import { next, open } from "./plots/open.mjs";
import { plane } from "./plots/plane.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? fallback : process.argv[i + 1]; };
const only = arg("only", "")?.split(",").filter(Boolean);
const SIZE = +arg("size", 3072);
const RAYS = +arg("rays", 196);
const out = arg("out", join(root, "public/world"));
const layoutFile = arg("out", null) ? join(out, "layout.json") : join(root, "src/lib/world/layout.json");
const tmp = "/tmp/world-build";
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
mkdirSync(out, { recursive: true });

/** Kolom dan baris tiap petak. Tiga belas petak terisi membentuk huruf N kalau dilihat dari atas. */
const plots = [
  { id: "p13", cell: [4, 0], build: alfamidi }, { id: "p12", cell: [4, 1], build: alfamart }, { id: "p11", cell: [4, 2], build: barista },
  { id: "p10", cell: [4, 3], build: gamemaster }, { id: "p9", cell: [4, 4], build: website }, { id: "p8", cell: [3, 3], build: ppif },
  { id: "p7", cell: [2, 2], build: documentation }, { id: "p6", cell: [1, 1], build: fair }, { id: "p5", cell: [0, 0], build: stage },
  { id: "p4", cell: [0, 1], build: security }, { id: "p3", cell: [0, 2], build: sim }, { id: "p2", cell: [0, 3], build: radio }, { id: "p1", cell: [0, 4], build: campus },
  { id: "o14", cell: [3, 0], build: next, empty: true },
  { id: "o1", cell: [1, 0], build: open.hillPines, empty: true }, { id: "o2", cell: [2, 0], build: open.pond, empty: true },
  { id: "o3", cell: [2, 1], build: open.forest, empty: true }, { id: "o4", cell: [3, 1], build: open.terraces, empty: true },
  { id: "o5", cell: [1, 2], build: open.river, empty: true }, { id: "o6", cell: [3, 2], build: open.orchard, empty: true },
  { id: "o7", cell: [1, 3], build: open.loneTree, empty: true }, { id: "o8", cell: [2, 3], build: open.court, empty: true },
  { id: "o9", cell: [1, 4], build: open.grove, empty: true }, { id: "o10", cell: [2, 4], build: open.lake, empty: true }, { id: "o11", cell: [3, 4], build: open.picnic, empty: true },
];
const SPACING = 11;
const DROP = -0.55; // petak kosong sedikit lebih rendah

/* ---------- Alas petak ---------- */

function zero() { const s = new THREE.Shape().absellipse(0, 0, 2.15, 3.05, 0, Math.PI * 2); s.holes.push(new THREE.Path().absellipse(0, 0, 1.12, 2.35, 0, Math.PI * 2)); return s; }
function one() { return new THREE.Shape([[-0.5, -3.0], [0.55, -3.0], [0.55, 3.05], [-0.2, 3.05], [-1.7, 1.95], [-1.7, 1.25], [-0.5, 1.95]].map(([x, y]) => new THREE.Vector2(x, y))); }
function base(k, empty) {
  k.lo = true;
  const top = empty ? "lawn" : "ivory";
  k.slab(roundedSquare(10, 0.55), 0.5, top, { y: -0.5, bevel: 0.05, curve: 7, fine: false });
  k.slab(roundedSquare(9.72, 0.5), 0.5, "wood", { y: -0.98, bevel: 0.03, curve: 7, fine: false });
  k.lo = false;
  k.flat = true;
  k.slab(roundedSquare(9.9, 0.55), 0.06, empty ? "ivory" : "ink", { y: -0.98, tilt: Math.PI, curve: 7, fine: false });
  k.slab(empty ? zero() : one(), 0.05, empty ? "ink" : "ivory", { y: -1.04, tilt: Math.PI, curve: 26, fine: false });
  k.flat = false;
}
// Bagian `lo` mendapat titik cahaya lebih sedikit, bagian `flat` tidak dipanggang sama sekali.
const put = Kit.prototype.put;
// Bagian kecil atau tipis cukup mendapat satu warna cahaya untuk seluruh permukaannya.
Kit.prototype.put = function (...a) {
  put.apply(this, a);
  const p = this.parts[this.parts.length - 1];
  p.geo.computeBoundingBox();
  const d = p.geo.boundingBox.getSize(new THREE.Vector3()).toArray().sort((x, y) => y - x);
  const tris = p.geo.attributes.position.count / 3;
  p.kind = this.flat || this.node === "head" ? "flat" : this.lo ? "lo" : d[0] < 0.34 || d[1] < 0.17 || (d[1] < 0.3 && tris > 60 && d[0] < 1.2) || this.node === "crane" ? "probe" : "hi";
};

/* ---------- Susun ---------- */

const chosen = plots.filter((p) => !only.length || only.includes(p.id));
const kits = [];
for (const [i, p] of chosen.entries()) { const k = new Kit(p.id, 11 + i * 7); base(k, p.empty); p.build(k); kits.push({ ...p, k }); }
if (!only.length || only.includes("plane")) { const k = new Kit("plane", 5); plane(k); kits.push({ id: "plane", k }); }

/** Satu mesh per simpul dan per kerapatan. */
const meshes = [];
let probes = 0;
const PER_ROW = Math.floor(SIZE / 2);
const probeUv = (i) => [(2 * (i % PER_ROW) + 1) / SIZE, 1 - (2 * Math.floor(i / PER_ROW) + 1) / SIZE];
for (const { id, k, cell, empty } of kits) for (const node of Object.keys(k.nodes)) for (const kind of ["hi", "lo", "flat", "probe"]) {
  const parts = k.parts.filter((p) => p.node === node && p.kind === kind);
  if (!parts.length) continue;
  const count = parts.reduce((n, p) => n + p.geo.attributes.position.count, 0);
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 4), puv = new Float32Array(count * 2), pow = new Float32Array(count);
  let o = 0;
  for (const p of parts) {
    if (!p.geo.attributes.normal) p.geo.computeVertexNormals();
    pos.set(p.geo.attributes.position.array, o * 3);
    nor.set(p.geo.attributes.normal.array, o * 3);
    const { r, g, b } = p.color.clone().convertLinearToSRGB();
    for (let i = 0; i < p.geo.attributes.position.count; i++) col.set([r, g, b, Math.min(1, p.glow / 3)], (o + i) * 4);
    pow.fill(p.power, o, o + p.geo.attributes.position.count);
    if (kind === "probe") { const u = probeUv(probes++); for (let i = 0; i < p.geo.attributes.position.count; i++) puv.set(u, (o + i) * 2); }
    o += p.geo.attributes.position.count;
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  g.setAttribute("power", new THREE.BufferAttribute(pow, 1));
  if (kind === "probe") g.setAttribute("uv", new THREE.BufferAttribute(puv, 2));
  g = mergeVertices(g, 1e-4);
  // Segitiga yang luasnya nol dibuang
  const P = g.attributes.position, idx = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < g.index.count; i += 3) { const [x, y, z] = [g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)]; a.fromBufferAttribute(P, x); b.fromBufferAttribute(P, y).sub(a); c.fromBufferAttribute(P, z).sub(a); if (b.cross(c).length() > 1e-7) idx.push(x, y, z); }
  meshes.push({ plot: id, cell, empty, node, kind, pos: P.array, nor: g.attributes.normal.array, col: g.attributes.color.array, idx: Uint32Array.from(idx), uv: g.attributes.uv?.array, pow: g.attributes.power.array });
}
if (process.argv.includes("--stats")) for (const { id, k } of kits) console.log(id.padEnd(6), "segitiga", k.parts.reduce((n, p) => n + p.geo.attributes.position.count / 3, 0), "bagian", k.parts.length, "garis", k.parts.reduce((n, p) => n + (p.fine && p.kind !== "flat" ? new THREE.EdgesGeometry(p.geo, 32).attributes.position.count / 2 : 0), 0));
const WHITE = probeUv(probes++); // titik cahaya penuh untuk sisi bawah petak
const RESERVED = 2 * Math.ceil(probes / PER_ROW) + 2;
console.log("probe", probes, "mesh", meshes.length, "segitiga", meshes.reduce((n, m) => n + m.idx.length / 3, 0));

/* ---------- Buka permukaan (xatlas) ---------- */

const bakeList = meshes.filter((m) => m.kind === "hi" || m.kind === "lo");
writeFileSync(join(tmp, "in.json"), JSON.stringify({ size: SIZE, high: SIZE - RESERVED, meshes: bakeList.map((m, i) => { for (const [n, a] of [["p", m.pos], ["n", m.nor], ["i", m.idx]]) writeFileSync(join(tmp, `${i}.${n}`), Buffer.from(a.buffer, a.byteOffset, a.byteLength)); return { scale: m.kind === "lo" ? 0.42 : m.plot === "plane" ? 1.25 : 1 }; }) }));
writeFileSync(join(tmp, "unwrap.py"), `
import json, sys, numpy as np, xatlas
d = sys.argv[1]; J = json.load(open(d + '/in.json')); c = xatlas.ChartOptions(); c.max_iterations = 2; c.max_cost = 4.0; c.normal_seam_weight = 1.0; c.normal_deviation_weight = 2.0
o = xatlas.PackOptions(); o.padding = 2; o.bilinear = True; o.rotate_charts = True
high = J['high']; t = 9.0; best = None
for k in range(12):
    B = xatlas.Atlas()
    for i, m in enumerate(J['meshes']):
        p = np.fromfile(f'{d}/{i}.p', np.float32).reshape(-1, 3) * m['scale']; n = np.fromfile(f'{d}/{i}.n', np.float32).reshape(-1, 3); f = np.fromfile(f'{d}/{i}.i', np.uint32).reshape(-1, 3)
        B.add_mesh(p, f, n)
    o.texels_per_unit = t; o.resolution = 0
    B.generate(c, o); big = max(B.width, B.height); print('kerapatan', round(t, 2), 'ukuran', B.width, B.height, 'bidang', B.chart_count, flush=True)
    if k and big <= high: best = B; break
    t *= high / big * .996
for i in range(len(J['meshes'])):
    v, f, u = best[i]; v.astype(np.uint32).tofile(f'{d}/{i}.vm'); f.astype(np.uint32).tofile(f'{d}/{i}.fi'); u.astype(np.float32).tofile(f'{d}/{i}.uv')
json.dump({'w': best.width, 'h': best.height}, open(d + '/out.json', 'w'))
`);
console.time("xatlas");
execFileSync("python3", [join(tmp, "unwrap.py"), tmp], { stdio: "inherit" });
console.timeEnd("xatlas");
const f32 = (f) => { const b = readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const u32 = (f) => { const b = readFileSync(f); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const atlas = JSON.parse(readFileSync(join(tmp, "out.json")));
bakeList.forEach((m, i) => {
  const map = u32(join(tmp, `${i}.vm`)), uv = f32(join(tmp, `${i}.uv`));
  const take = (a, n) => { const r = new Float32Array(map.length * n); map.forEach((v, j) => { for (let k = 0; k < n; k++) r[j * n + k] = a[v * n + k]; }); return r; };
  // uv dari xatlas dinormalkan ke ukuran atlasnya; dipindah ke ukuran gambar penuh
  for (let j = 0; j < uv.length; j += 2) { uv[j] *= atlas.w / SIZE; uv[j + 1] *= atlas.h / SIZE; }
  Object.assign(m, { pos: take(m.pos, 3), nor: take(m.nor, 3), col: take(m.col, 4), pow: take(m.pow, 1), uv, idx: u32(join(tmp, `${i}.fi`)) });
});
for (const m of meshes) if (m.kind === "flat") { m.uv = new Float32Array((m.pos.length / 3) * 2); for (let i = 0; i < m.uv.length; i += 2) m.uv.set(WHITE, i); }

/* ---------- Panggang cahaya ---------- */

const lum = (m, v) => { const f = (n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4); return Math.min(0.88, 0.2126 * f(m.col[v * 4]) + 0.7152 * f(m.col[v * 4 + 1]) + 0.0722 * f(m.col[v * 4 + 2])); };
const has = (c, r) => plots.some((p) => p.cell[0] === c && p.cell[1] === r);
function slabTris(x, y0, y1, z, half) {
  const g = new THREE.BoxGeometry(half * 2, y1 - y0, half * 2).toNonIndexed(); g.translate(x, (y0 + y1) / 2, z);
  const p = g.attributes.position.array, n = g.attributes.normal.array, r = [];
  for (let i = 0; i < p.length; i += 9) r.push([...p.slice(i, i + 9), ...n.slice(i, i + 9), 0, 0, 0, 0, 0, 0, 0.6, 0, 0]);
  return r;
}
function tris(list) {
  const r = [];
  for (const m of list) for (let i = 0; i < m.idx.length; i += 3) {
    const [a, b, c] = m.idx.subarray(i, i + 3);
    const t = [];
    for (const v of [a, b, c]) t.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]);
    for (const v of [a, b, c]) t.push(m.nor[v * 3], m.nor[v * 3 + 1], m.nor[v * 3 + 2]);
    for (const v of [a, b, c]) t.push(m.uv[v * 2], m.uv[v * 2 + 1]);
    t.push(lum(m, a), m.col[a * 4 + 3] * 3 * 5 * m.pow[a], m.kind === "flat" ? 0 : m.kind === "probe" ? 2 : 1);
    r.push(t);
  }
  return r;
}
const scenes = [];
for (const { id, k, cell, empty } of kits) for (const node of Object.keys(k.nodes)) {
  const list = meshes.filter((m) => m.plot === id && m.node === node);
  if (!list.length) continue;
  const t = tris(list);
  if (cell && node === "still") {
    const [c, r] = cell;
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) if ((x || z) && has(c + x, r + z)) { const e = plots.find((p) => p.cell[0] === c + x && p.cell[1] === r + z).empty; const d = (e ? DROP : 0) - (empty ? DROP : 0); t.push(...slabTris(x * SPACING, d - 1, d, z * SPACING, 5)); }
    const y = -1.55 - (empty ? DROP : 0); const L = 80;
    for (const q of [[[-L, y, L], [L, y, L], [L, y, -L]], [[-L, y, L], [L, y, -L], [-L, y, -L]]]) t.push([...q.flat(), 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0.72, 0, 0]);
  }
  scenes.push(t);
}
const chunks = [Buffer.from(Int32Array.of(scenes.length).buffer)];
for (const t of scenes) { chunks.push(Buffer.from(Int32Array.of(t.length).buffer), Buffer.from(Float32Array.from(t.flat()).buffer)); }
writeFileSync(join(tmp, "scene.bin"), Buffer.concat(chunks));
if (!existsSync(join(tmp, "bake"))) execFileSync("gcc", ["-O3", "-march=native", "-ffast-math", "-fopenmp", join(here, "bake.c"), "-o", join(tmp, "bake"), "-lm"]);
console.time("panggang");
execFileSync(join(tmp, "bake"), [join(tmp, "scene.bin"), join(tmp, "light.raw"), String(SIZE), String(RAYS)], { stdio: ["ignore", "ignore", "ignore"] });
console.timeEnd("panggang");
const raw = f32(join(tmp, "light.raw"));
for (const dx of [0, 1]) for (const dy of [0, 1]) { const x = Math.round(WHITE[0] * SIZE) - 1 + dx, y = Math.round(WHITE[1] * SIZE) - 1 + dy; raw[(y * SIZE + x) * 2] = 1; raw[(y * SIZE + x) * 2 + 1] = 0; }
const px = Buffer.alloc(SIZE * SIZE * 3);
const enc = (n, max) => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, n / max))));
for (let i = 0; i < SIZE * SIZE; i++) { const d = enc(raw[i * 2], 1.1); px[i * 3] = d; px[i * 3 + 1] = enc(raw[i * 2 + 1], 2.2); px[i * 3 + 2] = d; }
const sheet = () => sharp(px, { raw: { width: SIZE, height: SIZE, channels: 3 } });
await sheet().webp({ quality: 86, smartSubsample: true, effort: 6 }).toFile(join(out, "light.webp"));
await sheet().resize(2048, 2048, { kernel: "lanczos3" }).webp({ quality: 82, smartSubsample: true, effort: 6 }).toFile(join(out, "light-hp.webp"));

/* ---------- Tulis GLB ---------- */

const doc = new Document();
const buffer = doc.createBuffer();
const paint = doc.createMaterial("model").setRoughnessFactor(1).setMetallicFactor(0);
const lines = doc.createMaterial("garis");
const scene = doc.createScene("world");
const layout = { version: Date.now().toString(36), spacing: SPACING, drop: DROP, plots: {} };
for (const { id, k, cell, empty } of kits) {
  const top = doc.createNode(id);
  scene.addChild(top);
  for (const [name, info] of Object.entries(k.nodes)) {
    const node = doc.createNode(name === "still" ? `${id}.still` : `${id}.${name}`).setTranslation(info.pivot);
    if (info.turn) node.setRotation(info.turn);
    const mesh = doc.createMesh(`${id}.${name}`);
    const list = meshes.filter((m) => m.plot === id && m.node === name);
    if (list.length) {
      const n = list.reduce((s, m) => s + m.pos.length / 3, 0);
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Uint8Array(n * 4), I = [];
      let o = 0;
      for (const m of list) { P.set(m.pos, o * 3); N.set(m.nor, o * 3); for (let i = 0; i < m.uv.length; i++) U[o * 2 + i] = m.uv[i]; for (let i = 0; i < m.col.length; i++) K[o * 4 + i] = Math.round(m.col[i] * 255); for (const i of m.idx) I.push(i + o); o += m.pos.length / 3; }
      const acc = (type, arr, norm = false) => doc.createAccessor().setType(type).setArray(arr).setNormalized(norm).setBuffer(buffer);
      mesh.addPrimitive(doc.createPrimitive().setIndices(acc("SCALAR", n > 65535 ? Uint32Array.from(I) : Uint16Array.from(I))).setAttribute("POSITION", acc("VEC3", P)).setAttribute("NORMAL", acc("VEC3", N)).setAttribute("TEXCOORD_0", acc("VEC2", U)).setAttribute("COLOR_0", acc("VEC4", K, true)).setMaterial(paint));
    }
    // Garis tepi seperti gambar kerja
    const seg = [];
    for (const p of k.parts) if (p.node === name && p.fine && !p.flat) { const e = new THREE.EdgesGeometry(p.geo, 32).attributes.position.array; for (const v of e) seg.push(v); }
    node.setMesh(mesh);
    top.addChild(node);
    if (seg.length) { const lm = doc.createMesh(`${id}.${name}.line`); lm.addPrimitive(doc.createPrimitive().setMode(1).setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(Float32Array.from(seg)).setBuffer(buffer)).setMaterial(lines)); node.addChild(doc.createNode(`${id}.${name}.line`).setMesh(lm)); }
  }
  layout.plots[id] = { cell, empty: !!empty, people: k.people, marks: k.marks };
}
await MeshoptEncoder.ready;
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 13, quantizeColor: 8, quantizationVolume: "mesh" }));
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const glb = await io.writeBinary(doc);
writeFileSync(join(out, "world.glb"), glb);
// Vercel tidak mengompres .glb, jadi dikompres di sini dan dibuka lagi oleh browser.
writeFileSync(join(out, "world.bin"), gzipSync(glb, { level: 9 }));
mkdirSync(dirname(layoutFile), { recursive: true });
writeFileSync(layoutFile, JSON.stringify(layout));
const kb = (f) => Math.round(readFileSync(f).length / 1024) + " KB";
console.log("world.bin", kb(join(out, "world.bin")), "world.glb", kb(join(out, "world.glb")), "light.webp", kb(join(out, "light.webp")), "layout", kb(layoutFile), "orang", kits.reduce((n, x) => n + x.k.people.length, 0));
