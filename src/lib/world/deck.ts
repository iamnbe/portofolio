import { BufferAttribute, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, type PerspectiveCamera, Shape, ShapeGeometry, SRGBColorSpace, type Texture, TextureLoader, Vector3 } from "three";
import { draw } from "./fx";
import { paint } from "./shading";

/** `art` adalah gambar diam petak, dipakai kartu yang belum punya tangkapan layar. */
export type CardInfo = { title: string; cover: string | null; phone: string | null; art: string | null };
const W = 5;
const H = 3;
const THICK = 0.07;
const DEPTH = 20;

const rounded = (w: number, h: number, r: number) => {
  const s = new Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r).lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
};
/** Bidang bergambar dengan sudut membulat. */
function face(w: number, h: number, r: number, map: Texture) {
  const g = new ShapeGeometry(rounded(w, h, r), 8);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / w + 0.5, p.getY(i) / h + 0.5], i * 2);
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return new Mesh(g, new MeshBasicMaterial({ map, toneMapped: false }));
}
function slab(w: number, h: number, r: number, d: number, tint: [number, number, number]) {
  const g = new ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -d / 2);
  const c = new Float32Array(g.attributes.position.count * 4);
  for (let i = 0; i < c.length; i += 4) c.set([...tint, 0], i);
  g.setAttribute("color", new BufferAttribute(c, 4));
  return new Mesh(g, paint({ baked: false, glow: false }));
}

/** Kartu proyek yang melayang di depan kamera. Bisa digeser, dilempar, dan miring mengikuti penunjuk. */
export function makeDeck(cards: CardInfo[], font: string) {
  const group = new Group();
  const loader = new TextureLoader();
  /** Gambar baru dipasang setelah selesai diunduh, jadi kartunya tidak pernah tampil hitam. */
  const load = (src: string, material: MeshBasicMaterial) =>
    loader.load(src, (t) => {
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 6;
      material.map = t;
    });
  /** Kartu tanpa tangkapan layar: judulnya sendiri di atas pola petak. */
  const blank = (title: string, seed: number, art?: HTMLImageElement) =>
    draw(1200, 720, (c, w, h) => {
      c.fillStyle = art ? "#d3e2dc" : "#f6f3ea";
      c.fillRect(0, 0, w, h);
      const s = 48;
      for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) {
        const v = Math.sin(x * 0.42 + seed * 3.1) + Math.sin(y * 0.55 + seed) + Math.sin((x + y) * 0.31 + seed * 1.7);
        if (v < 0.75) continue;
        c.fillStyle = art ? (v > 1.7 ? "#c0d5cd" : "#c9dcd4") : v > 1.7 ? "#c9d8c4" : "#dfe6d8";
        c.beginPath();
        c.roundRect(x * s + 2, y * s + 2, s - 4, s - 4, 7);
        c.fill();
      }
      if (art) { const s2 = 1.06; c.drawImage(art, w - 900 * s2 + 34, h - 760 * s2 + 26, 900 * s2, 760 * s2); }
      c.fillStyle = "#12261f";
      c.font = `500 ${art ? 92 : 104}px ${font}`;
      const words = title.split(" ");
      const lines: string[] = [];
      for (const word of words) { const trial = lines.length ? `${lines[lines.length - 1]} ${word}` : word; if (lines.length && c.measureText(trial).width < (art ? 520 : w - 150)) lines[lines.length - 1] = trial; else lines.push(word); }
      lines.forEach((l, i) => (art ? c.fillText(l, 64, 142 + i * 92) : c.fillText(l, 72, h - 82 - (lines.length - 1 - i) * 104)));
    });
  const back = draw(1200, 720, (c, w, h) => {
    c.fillStyle = "#12302b";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(246,243,234,.35)";
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(34, 34, w - 68, h - 68, 26);
    c.stroke();
    ["10001", "11001", "10101", "10011", "10001"].forEach((row, y) => [...row].forEach((b, x) => { c.fillStyle = b === "1" ? "#f6f3ea" : "rgba(246,243,234,.16)"; c.beginPath(); c.roundRect(w / 2 - 180 + x * 74, h / 2 - 180 + y * 74, 62, 62, 10); c.fill(); }));
  });

  const items = cards.map((card, i) => {
    const holder = new Group();
    const body = slab(W, H, 0.17, THICK, [0.965, 0.95, 0.915]);
    const front = face(W - 0.16, H - 0.16, 0.11, blank(card.title, i + 1));
    front.position.z = THICK / 2 + 0.024;
    const rear = face(W - 0.16, H - 0.16, 0.11, back);
    rear.position.z = -THICK / 2 - 0.024;
    rear.rotation.y = Math.PI;
    holder.add(body, front, rear);
    let phone: Group | null = null;
    if (card.phone) {
      phone = new Group();
      const shell = slab(1.02, 2.1, 0.15, 0.09, [0.11, 0.17, 0.15]);
      const glass = face(0.94, 2.02, 0.11, back);
      glass.position.z = 0.066;
      phone.add(shell, glass);
      phone.position.set(W / 2 - 0.42, -0.62, 0.62);
      holder.add(phone);
    }
    group.add(holder);
    return { card, holder, front, phone, loaded: false, flip: 0 };
  });
  /** Gambar baru diunduh saat bagian proyek sudah dekat. */
  function fetchAll() {
    for (const it of items) {
      if (it.loaded) continue;
      it.loaded = true;
      if (it.card.art) {
        const img = new Image();
        img.onload = () => ((it.front.material as MeshBasicMaterial).map = blank(it.card.title, items.indexOf(it) + 1, img));
        img.src = it.card.art;
      }
      if (it.card.cover) load(it.card.cover, it.front.material as MeshBasicMaterial);
      if (it.card.phone && it.phone) load(it.card.phone, (it.phone.children[1] as Mesh<ShapeGeometry, MeshBasicMaterial>).material);
    }
  }

  let pos = 0;
  let goal = 0;
  let push = 0;
  let held = false;
  const tilt = { x: 0, y: 0 };
  const corner = new Vector3();
  let area = { l: 0, t: 0, r: 0, b: 0 };

  return {
    group,
    fetchAll,
    get index() { return Math.round(MathUtils.clamp(goal, 0, items.length - 1)); },
    go(i: number) { goal = MathUtils.clamp(i, 0, items.length - 1); push = 0; },
    grab() { held = true; push = 0; },
    /** `d` dalam satuan kartu. */
    drag(d: number) { goal = MathUtils.clamp(goal - d, -0.45, items.length - 0.55); push = push * 0.6 - d * 0.4; },
    release() { held = false; goal = MathUtils.clamp(Math.round(goal + MathUtils.clamp(push * 7, -1.2, 1.2)), 0, items.length - 1); },
    /** Kartu diputar sekali, dipakai saat proyeknya dibuka. */
    spin() { items[this.index].flip = 1; },
    settle() { pos = goal; },
    update(t: number, dt: number, camera: PerspectiveCamera, shown: number, aspect: number, side: boolean, box: [number, number, number, number], sx: number, sy: number, px: number, py: number) {
      group.visible = shown > 0.004;
      if (!group.visible) return;
      pos += (goal - pos) * (1 - Math.exp(-dt * (held ? 22 : 7.5)));
      tilt.x += (px - tilt.x) * (1 - Math.exp(-dt * 6));
      tilt.y += (py - tilt.y) * (1 - Math.exp(-dt * 6));
      const high = 2 * DEPTH * Math.tan(MathUtils.degToRad(camera.fov / 2));
      const wide = high * aspect;
      const size = Math.min(((box[2] - box[0]) * wide) / (W + 0.5), ((box[3] - box[1]) * high) / (H + 0.4));
      const cx = ((box[0] + box[2]) / 2 - 0.5 - sx) * wide;
      const cy = -((box[1] + box[3]) / 2 - 0.5 - sy) * high;
      group.position.copy(camera.position);
      group.quaternion.copy(camera.quaternion);
      items.forEach((it, i) => {
        const d = i - pos;
        const a = Math.abs(d);
        const { holder } = it;
        holder.visible = a < 4;
        if (!holder.visible) return;
        const near = Math.max(0, 1 - a);
        // Di layar lebar teksnya ada di kiri, jadi kartu yang sudah lewat terbang ke atas, bukan ke balik teks
        const past = side ? MathUtils.clamp(-d, 0, 1) : 0;
        if (past === 1) { holder.visible = false; return; }
        const e = MathUtils.smoothstep(shown * 1.5 - Math.min(0.5, a * 0.12), 0, 1);
        const s = Math.sign(d);
        holder.scale.setScalar(size * (1 - Math.min(0.28, a * 0.09)));
        holder.position.set(
          cx + (past ? -past * 0.1 : s * (Math.min(1, a) * 0.92 + Math.max(0, a - 1) * 0.34) * 0.62) * W * size,
          cy + (1 - e) * -high * 0.95 + Math.sin(t * 1.1 + i) * 0.035 * size - (past ? 0 : a * 0.07 * size) + past * past * (3 - 2 * past) * high * 0.86,
          -DEPTH - Math.min(3.4, a * 1.5) * size,
        );
        it.flip = Math.max(0, it.flip - dt * 1.3);
        const spin = it.flip > 0 ? (1 - it.flip) ** 2 * Math.PI * 2 : 0;
        holder.rotation.set(near * tilt.y * 0.22 + (1 - e) * 0.9 - past * 0.7, -MathUtils.clamp(past ? 0 : d, -1.4, 1.4) * 0.5 + near * tilt.x * 0.34 + spin, (past ? past * 0.16 : -d * 0.045) + (1 - e) * 0.3 * (i % 2 ? 1 : -1));
        if (it.phone) {
          it.phone.position.z = 0.35 + near * 0.55;
          it.phone.position.y = -0.62 + Math.sin(t * 1.3 + i) * 0.04 * near;
        }
      });
      // Luas kartu aktif di layar, untuk mengenali ketukan
      const it = items[this.index];
      it.holder.updateWorldMatrix(true, false);
      const xs: number[] = [];
      const ys: number[] = [];
      for (const [x, y] of [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]) { corner.set(x, y, 0).applyMatrix4(it.holder.matrixWorld).project(camera); xs.push((corner.x + 1) / 2); ys.push((1 - corner.y) / 2); }
      area = { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
    },
    /** `x` dan `y` pecahan layar. */
    hit: (x: number, y: number) => group.visible && x > area.l && x < area.r && y > area.t && y < area.b,
    area: () => area,
  };
}
export type Deck = ReturnType<typeof makeDeck>;
