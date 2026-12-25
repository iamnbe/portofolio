import { BufferAttribute, BufferGeometry, CylinderGeometry, DataTexture, Float32BufferAttribute, Group, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, type Raycaster, ShaderMaterial, SRGBColorSpace, type Texture, TextureLoader, Vector2, Vector3, VideoTexture } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { paint } from "./shading";

/** `sides` adalah tiga foto berjajar dalam satu gambar, `poster` gambar diam dari videonya. */
export type BoardInfo = { sides: string; poster: string; video: string };

const SIDES = 3;
const SLATS = 14;
const THIRD = (Math.PI * 2) / SIDES;
/** Ukuran foto besar dan layar video, dan tinggi kakinya. */
const PHOTO = { w: 18, h: 24, foot: 5.4, deep: 2 };
const SCREEN = { w: 10.8, h: 14.4, foot: 4.4, deep: 1.3 };
const [IVORY, OAK, MAGENTA, INK, LAMP] = ["#f4f0e6", "#b07f51", "#b0205f", "#263a35", "#ffe2b0"];

/** Memberi warna satu benda. `glow` adalah seberapa terang ia menyala di malam hari. */
function tint(source: BufferGeometry, color: string, glow = 0) {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const list = new Float32Array(g.attributes.position.count * 4);
  for (let i = 0; i < list.length; i += 4) list.set([...c, glow], i);
  return g.setAttribute("color", new BufferAttribute(list, 4));
}

/** Rangka papan reklame, sekeluarga dengan papan nama kecil di petak 14: gading, palang magenta, dan tiang kayu. */
function stand({ w, h, foot, deep }: typeof PHOTO, big: boolean) {
  const parts: BufferGeometry[] = [];
  const box = (a: number, b: number, c: number, color: string, x: number, y: number, z: number, r = 0.1) => parts.push(tint(new RoundedBoxGeometry(a, b, c, 2, r).translate(x, y, z), color));
  const rim = 0.7;
  const mid = foot + h / 2;
  box(w + rim * 2, h + rim * 2, 0.4, IVORY, 0, mid, -deep / 2 - 0.2);
  for (const s of [-1, 1]) {
    box(rim, h + rim * 2, deep, IVORY, s * (w / 2 + rim / 2), mid, 0);
    box(w + rim * 2, rim, deep, IVORY, 0, mid + s * (h / 2 + rim / 2), 0);
    box(big ? 1.1 : 0.8, foot + h * 0.8, big ? 1.1 : 0.8, OAK, s * w * 0.31, (foot + h * 0.8) / 2, -deep / 2 - 0.8);
  }
  box(w + rim * 2 + 1.5, 0.75, deep + 1.1, MAGENTA, 0, foot + h + rim + 0.36, 0, 0.14);
  if (!big) return mergeGeometries(parts)!;
  // Papan pijak dengan dua orang kecil di atasnya, supaya terasa sebesar apa fotonya
  const [y, z] = [foot - rim - 0.55, deep / 2 + 0.95];
  box(w * 0.94, 0.16, 1.5, OAK, 0, y, z, 0.05);
  for (let i = 0; i <= 6; i++) box(0.09, 0.95, 0.09, INK, (i / 6 - 0.5) * w * 0.92, y + 0.5, z + 0.68, 0.02);
  box(w * 0.93, 0.08, 0.08, INK, 0, y + 0.98, z + 0.68, 0.02);
  const profile = [[0.001, 0], [0.2, 0], [0.21, 0.05], [0.16, 0.36], [0.22, 0.62], [0.18, 0.73], [0.07, 0.79], [0.001, 0.79]].map(([a, b]) => new Vector2(a, b));
  for (const [x, color] of [[-w * 0.36, "#4f8aa3"], [w * 0.17, "#cfa659"]] as const) {
    parts.push(tint(new LatheGeometry(profile, 14).translate(x, y + 0.08, z), color));
    const head = new LatheGeometry(Array.from({ length: 9 }, (_, i) => new Vector2(Math.max(0.001, Math.sin((i / 8) * Math.PI) * 0.18), -Math.cos((i / 8) * Math.PI) * 0.18)), 14);
    parts.push(tint(head.translate(x, y + 1.03, z), "#f2e0cc"));
  }
  // Lampu sorot dari bawah
  for (const x of [-0.34, 0, 0.34]) {
    box(0.13, 0.13, 1.9, INK, x * w, y - 0.12, z + 1.3, 0.04);
    parts.push(tint(new CylinderGeometry(0.42, 0.3, 0.5, 18).rotateX(-0.6).translate(x * w, y + 0.02, z + 2.3), INK));
    parts.push(tint(new CylinderGeometry(0.34, 0.34, 0.04, 18).translate(0, 0.27, 0).rotateX(-0.6).translate(x * w, y + 0.02, z + 2.3), LAMP, 1));
  }
  return mergeGeometries(parts)!;
}

/**
 * Bilah-bilah prisma segitiga. Tiap bilah memuat potongan dari tiga foto, jadi saat semuanya berputar
 * sepertiga lingkaran, fotonya berganti. Papan reklame sungguhan juga bekerja seperti ini.
 */
function slats(w: number, h: number) {
  const s = w / SLATS;
  const r = s / (2 * Math.sqrt(3));
  const [position, normal, uv, axis, order, index]: number[][] = [[], [], [], [], [], []];
  for (let i = 0; i < SLATS; i++) for (let k = 0; k < SIDES; k++) {
    const [c, n] = [Math.cos(k * THIRD), Math.sin(k * THIRD)];
    const at = position.length / 3;
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = (a - 0.5) * s;
      position.push(x * c + r * n, (b - 0.5) * h, -x * n + r * c);
      normal.push(n, 0, c);
      uv.push((k + (i + a) / SLATS) / SIDES, b);
      axis.push(-w / 2 + s * (i + 0.5));
      order.push(i / (SLATS - 1));
    }
    index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("aAxis", new Float32BufferAttribute(axis, 1));
  g.setAttribute("aOrder", new Float32BufferAttribute(order, 1));
  g.setIndex(index);
  return g;
}

/** Papan foto dan layar video Nathan di belakang kota mini. Rebah selama tidak dilihat, lalu berdiri seperti buku pop-up. */
export function makeBillboards(info: BoardInfo, still: boolean) {
  const group = new Group();
  group.visible = false;
  const loader = new TextureLoader();
  const wood = paint({ baked: false });
  const empty = new DataTexture(new Uint8Array([38, 58, 53, 255]), 1, 1);
  empty.needsUpdate = true;

  const faces = new ShaderMaterial({
    uniforms: { uMap: { value: empty as Texture }, uSide: { value: 0 }, uMix: { value: 0 }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
attribute float aAxis, aOrder;
uniform float uSide, uMix;
varying vec2 vUv;
varying float vFace;
void main() {
  float t = clamp(uMix * 1.8 - aOrder * 0.8, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float a = -(uSide + t) * ${THIRD.toFixed(7)};
  float c = cos(a), s = sin(a);
  vec3 p = vec3(position.x * c + position.z * s + aAxis, position.y, position.z * c - position.x * s);
  vFace = normal.z * c - normal.x * s;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform sampler2D uMap;
uniform float uDim;
varying vec2 vUv;
varying float vFace;
void main() {
  gl_FragColor = vec4(texture2D(uMap, vUv).rgb * mix(0.22, 1.0, smoothstep(0.0, 0.94, vFace)) * uDim, 1.0);
  #include <colorspace_fragment>
}`,
  });
  const screen = new MeshBasicMaterial({ map: empty, toneMapped: false });

  const make = (size: typeof PHOTO, big: boolean) => {
    const holder = new Group();
    const frame = new Mesh(stand(size, big), wood);
    frame.castShadow = frame.receiveShadow = true;
    const face = new Mesh(big ? slats(size.w, size.h) : new PlaneGeometry(size.w, size.h), big ? faces : screen);
    face.position.set(0, size.foot + size.h / 2, big ? 0 : size.deep / 2 - 0.35);
    // Bidang tak terlihat untuk mengenali ketukan
    const touch = new Mesh(new PlaneGeometry(size.w + 1.4, size.h + 1.4), wood);
    touch.position.set(0, size.foot + size.h / 2, size.deep / 2);
    touch.visible = false;
    holder.add(frame, face, touch);
    group.add(holder);
    return { holder, touch, up: 0 };
  };
  const photo = make(PHOTO, true);
  const film = make(SCREEN, false);

  let asked = false;
  let ready = 0;
  let side = still ? 1 : 0;
  let goal = side;
  let mix = 0;
  let video: HTMLVideoElement | null = null;
  let paused = still;
  let watching = false;
  faces.uniforms.uSide.value = side;

  function play() {
    if (!video) return;
    if (watching && !paused) video.play().then(() => { if (!(screen.map instanceof VideoTexture)) { const t = new VideoTexture(video!); t.colorSpace = SRGBColorSpace; screen.map = t; screen.needsUpdate = true; } }).catch(() => {});
    else video.pause();
  }

  return {
    group,
    photo: photo.holder,
    film: film.holder,
    size: { photo: PHOTO, film: SCREEN },
    /** Diunduh saat bagiannya sudah dekat. Papannya baru berdiri setelah fotonya siap. */
    fetchAll() {
      if (asked) return;
      asked = true;
      const get = (src: string, done: (t: Texture) => void) =>
        loader.load(src, (t) => {
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = 8;
          done(t);
          ready++;
        }, undefined, () => ready++);
      get(info.sides, (t) => (faces.uniforms.uMap.value = t));
      get(info.poster, (t) => (screen.map = t));
      video = Object.assign(document.createElement("video"), { src: info.video, loop: true, muted: true, playsInline: true, preload: "auto" });
      video.setAttribute("playsinline", "");
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;
      // Sebagian browser HP hanya memutar video yang terpasang di halaman
      video.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
      document.body.append(video);
      play();
    },
    /** Foto yang sedang menghadap depan, 0 sampai 2. */
    get side() { return ((goal % SIDES) + SIDES) % SIDES; },
    turn() { goal++; },
    /** Benar kalau papan fotonya sudah tegak. */
    get standing() { return photo.up > 0.96; },
    get paused() { return paused; },
    toggle() { paused = !paused; play(); return paused; },
    /** Apa yang kena sinar dari penunjuk. */
    hit(ray: Raycaster): "photo" | "film" | null {
      if (!group.visible) return null;
      if (film.up > 0.9 && ray.intersectObject(film.touch).length) return "film";
      return photo.up > 0.9 && ray.intersectObject(photo.touch).length ? "photo" : null;
    },
    center: (out: Vector3) => photo.holder.localToWorld(out.set(0, PHOTO.foot + PHOTO.h / 2, 0)),
    /** `shown` 0 sampai 1 mengikuti gulirannya, `lamp` seberapa malam. */
    update(dt: number, shown: number, lamp: number) {
      const want = ready > 1 ? shown : 0;
      if (watching !== want > 0.5) { watching = want > 0.5; play(); }
      for (const [b, late] of [[photo, 0], [film, 0.26]] as const) {
        const to = MathUtils.smoothstep(want, 0.42 + late * 0.6, 0.78 + late * 0.6);
        b.up += (to - b.up) * (still ? 1 : 1 - Math.exp(-dt * 7));
        // Sedikit kelewatan lalu kembali tegak
        b.holder.rotation.x = (1 - b.up) * -1.62 + Math.sin(b.up * Math.PI) * 0.1;
        b.holder.visible = b.up > 0.004;
      }
      group.visible = photo.up > 0.004 || film.up > 0.004;
      if (side < goal) {
        mix = still ? 1 : mix + dt / (goal - side > 1 ? 0.7 : 1.5);
        if (mix >= 1) { side++; mix = side < goal ? 0.001 : 0; }
      }
      faces.uniforms.uSide.value = side % SIDES;
      faces.uniforms.uMix.value = mix;
      const dim = 1 - lamp * 0.1;
      faces.uniforms.uDim.value = dim;
      screen.color.setScalar(dim);
    },
    settle(shown: number) { photo.up = film.up = shown > 0.5 && ready > 1 ? 1 : 0; side = goal; mix = 0; },
  };
}
export type Billboards = ReturnType<typeof makeBillboards>;
