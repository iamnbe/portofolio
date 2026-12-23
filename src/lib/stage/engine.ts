import { gsap } from "gsap";
import * as THREE from "three";
import { createGlass, DROPS } from "./glass";
import { buildCamera, SCREEN_ASPECT } from "./model";
import { listenForSteps, type Step } from "./pager";
import { frameOf, type SceneName } from "./scenes";
import { blankScreen } from "./textures";

export type Rect = { left: number; top: number; width: number; height: number };
/** Gambar untuk layar kamera. Tanpa `src`, judulnya yang ditulis di layar. */
export type ScreenSource = { title: string; note: string; src: string | null };

export type StageHandle = {
  /** Menyambungkan 3D ke panel halaman utama yang sedang tampil. */
  mount: () => void;
  unmount: () => void;
  /** Meluncur ke perhentian lain. Mengembalikan false kalau sudah di ujung. */
  go: (step: Step) => boolean;
  /** Langsung ke posisi scroll sekarang tanpa terbang melewati perhentian lain. */
  jump: () => void;
  setClear: (clear: boolean) => void;
  pressShutter: () => void;
  /** Letak layar kamera di jendela browser saat ini. */
  screenRect: () => Rect;
};

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Kecepatan luncuran antarperhentian. Angka lebih kecil berarti lebih lambat dan lembut. */
const GLIDE = 5.6;
/** Lebih pelan di antara halaman pembuka dan bagian kedua, supaya karakternya sempat terlihat masuk ke kamera. */
const OPENING = 0.62;

/**
 * Menghidupkan kanvas 3D dan panel teks. Semua yang tampil menempel di layar, jadi posisi scroll
 * halaman cukup langsung dipindah ke perhentian tujuan, lalu 3D dan panel meluncur menyusul
 * dengan gerakan pegas. Mengembalikan null kalau WebGL tidak tersedia.
 */
export function createStage(canvas: HTMLCanvasElement, screens: ScreenSource[]): StageHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sections: HTMLElement[] = [];
  let frames: number[][] = [];
  let panels: { element: HTMLElement; side: number }[] = [];
  let firstProject = 0;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const font = getComputedStyle(root).getPropertyValue("--font-familjen") || "sans-serif";
  const loader = new THREE.TextureLoader();
  const pictures = screens.map(({ title, note, src }) => {
    if (!src) return blankScreen(title, note, font);
    const texture = loader.load(src, (t) => {
      // Bagian bawah gambar dipotong sedikit supaya pas dengan bentuk layar.
      const visible = t.image.width / t.image.height / SCREEN_ASPECT;
      t.repeat.y = Math.min(1, visible);
      t.offset.y = 1 - t.repeat.y;
      // Dikirim ke kartu grafis sekarang, supaya tidak tersendat saat gambarnya pertama kali tampil.
      renderer.initTexture(t);
      drawn = -1;
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  });
  const model = buildCamera(renderer, font, pictures);
  renderer.compile(model.scene, camera);

  /* Kanvas usapan: putih berarti sudah bersih. */
  const wipeCanvas = document.createElement("canvas");
  const wipe = wipeCanvas.getContext("2d")!;
  let wipeTexture = new THREE.CanvasTexture(wipeCanvas);
  const glass = createGlass(renderer, wipeTexture);
  const u = glass.uniforms;

  let width = 0;
  let height = 0;
  let mobile = false;
  /** Perhentian tujuan, posisi yang sedang tampil, dan kecepatannya. */
  let index = 0;
  let current = -1;
  let velocity = 0;
  let glide = GLIDE;
  let lagged = 0;
  let mountedAt = 0;
  let drawn = -1;
  let dirty = true;
  let clear = false;
  let quality = 1;

  const cover = (style: string | CanvasGradient) => {
    wipe.fillStyle = style;
    wipe.fillRect(0, 0, wipeCanvas.width, wipeCanvas.height);
  };

  function resize() {
    // Bilah alamat di HP mengubah tinggi layar saat scroll. Embun tidak perlu diulang karenanya.
    const sameWidth = canvas.clientWidth === width;
    mobile = innerWidth <= 760;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.max(0.75, Math.min(devicePixelRatio, mobile ? 1.5 : 1.6) * quality);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    glass.resize(width, height, ratio);
    u.mobile.value = mobile ? 1 : 0;
    if (!sameWidth) {
      wipeCanvas.width = 320;
      wipeCanvas.height = Math.round((320 * height) / width);
      cover("#000");
      wipeTexture.dispose();
      wipeTexture = new THREE.CanvasTexture(wipeCanvas);
      wipeTexture.generateMipmaps = false;
      wipeTexture.minFilter = THREE.LinearFilter;
      u.wipeMap.value = wipeTexture;
    }
    drawn = -1;
  }

  /** Posisi scroll dalam satuan perhentian: 0 perhentian pertama, 1 kedua, dan seterusnya. */
  function scrollPosition() {
    const middle = scrollY + innerHeight / 2;
    const centers = sections.map((s) => s.offsetTop + s.offsetHeight / 2);
    if (centers.length < 2) return 0;
    let i = 0;
    while (i < centers.length - 2 && middle > centers[i + 1]) i++;
    return clamp(i + (middle - centers[i]) / (centers[i + 1] - centers[i]), 0, centers.length - 1);
  }

  const nearest = () => Math.round(scrollPosition());
  /** Menaruh scroll halaman tepat di perhentian tujuan. */
  const align = () => {
    const top = Math.round(sections[index].offsetTop + sections[index].offsetHeight / 2 - innerHeight / 2);
    if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: "instant" });
  };
  function goTo(next: number) {
    if (next === index) return;
    index = next;
    // Perjalanan jauh, misalnya dari menu Contact, dibuat sedikit lebih pelan.
    glide = (Math.min(next, current) < 0.5 && Math.max(next, current) < 1.5 ? OPENING : 1) * GLIDE / (1 + 0.05 * Math.max(0, Math.abs(next - current) - 1));
  }
  function go(step: Step) {
    if (!sections.length) return false;
    const next = step === "first" ? 0 : step === "last" ? sections.length - 1 : clamp(index + step, 0, sections.length - 1);
    if (next === index) return false;
    goTo(next);
    align();
    return true;
  }

  /** Panel meluncur berlawanan arah dengan kamera 3D, lalu berhenti di sisinya. */
  function movePanels(position: number) {
    panels.forEach(({ element, side }, i) => {
      const offset = position - i;
      const away = Math.abs(offset);
      if (away >= 1) {
        element.removeAttribute("data-active");
        element.style.opacity = "0";
        return;
      }
      const fade = clamp(1 - (away - 0.06) / 0.44);
      const opacity = fade * fade * (3 - 2 * fade);
      const neighbour = panels[i + (offset > 0 ? 1 : -1)];
      const direction = neighbour ? (neighbour.side - side) / 2 : 0;
      const x = reduced ? 0 : direction * away * width * (mobile ? 0.34 : 0.5);
      element.style.opacity = opacity.toFixed(3);
      element.style.transform = reduced ? "none" : `translate3d(${x.toFixed(1)}px, ${(offset * -14).toFixed(1)}px, 0) scale(${(1 - away * 0.05).toFixed(4)})`;
      element.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
      if (opacity > 0.55) element.dataset.active = "typed";
      else if (!element.dataset.active) element.dataset.active = "waiting";
    });
  }

  function drawScene(position: number) {
    const i = clamp(Math.floor(position), 0, Math.max(0, frames.length - 2));
    const next = frames[i + 1] ?? frames[i];
    const mix = frames[i].map((value, k) => value + (next[k] - value) * (position - i));
    const [azimuth, elevation, distance, tx, ty, tz, shift, ringAngle, fog, filterVisible, spread] = mix;

    const viewHeight = mobile ? height * 0.58 : height;
    const aspect = width / viewHeight;
    // Di HP, karakter di halaman pembuka dibuat sedikit lebih besar karena bentuknya tegak.
    const reach = distance * Math.max(1, (mobile ? 1.18 - 0.24 * clamp(1 - position) : 1.6) / aspect);
    const a = THREE.MathUtils.degToRad(azimuth);
    const e = THREE.MathUtils.degToRad(elevation);
    camera.position.set(tx + Math.sin(a) * Math.cos(e) * reach, ty + Math.sin(e) * reach, tz + Math.cos(a) * Math.cos(e) * reach);
    camera.aspect = aspect;
    camera.lookAt(tx, ty, tz);
    camera.setViewOffset(width, viewHeight, -shift * width * (mobile ? 0.24 : 1), 0, width, height);

    model.act(reduced ? 0 : performance.now() / 1000 - mountedAt / 1000, clamp(position), look.x, look.y);
    model.ring.rotation.z = ringAngle;
    model.screen.show(position - firstProject);
    model.filters.forEach(({ group, set }, n) => {
      group.position.set(spread * (n - 1) * 1.02, -0.02 + spread * (n === 1 ? 0.42 : -0.3), 2.15 + n * 0.62 * (1 - spread) + spread * n * 0.12);
      group.rotation.y = spread * (n - 1) * -0.3;
      set(filterVisible);
    });

    u.fog.value = fog;
    u.side.value = shift / 0.2;
    u.from.value.fromArray(mix, 11);
    u.to.value.fromArray(mix, 14);
    u.mistColor.value.fromArray(mix, 17);
    root.classList.toggle("light-scene", mix[20] <= 0.5);
    glass.capture(model.scene, camera);
  }

  /* ---------- Mengusap embun ---------- */

  let last: [number, number] | null = null;
  const dab = (x: number, y: number, radius: number) => {
    const k = wipeCanvas.width / width;
    const g = wipe.createRadialGradient(x * k, y * k, radius * k * 0.35, x * k, y * k, radius * k);
    g.addColorStop(0, "rgba(255,255,255,.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    cover(g);
  };
  const rub = (x: number, y: number) => {
    const radius = Math.max(46, Math.min(width, height) * 0.13);
    const [fromX, fromY] = last ?? [x, y];
    const steps = clamp(Math.ceil(Math.hypot(x - fromX, y - fromY) / (radius * 0.35)), 1, 24);
    for (let i = 1; i <= steps; i++) dab(fromX + ((x - fromX) * i) / steps, fromY + ((y - fromY) * i) / steps, radius);
    last = [x, y];
    dirty = true;
  };

  /* Satu usapan otomatis di awal, sebagai petunjuk bahwa kacanya bisa diusap. */
  const hint = { t: 0 };
  const demo = gsap.to(hint, {
    t: 1, duration: 1.5, delay: 1.1, ease: "sine.inOut", paused: reduced,
    onUpdate: () => rub(width * ((mobile ? 0.5 : 0.7) + (hint.t - 0.5) * (mobile ? 0.62 : 0.3)), height * ((mobile ? 0.29 : 0.5) + Math.sin(hint.t * 9) * (mobile ? 0.07 : 0.12))),
    onComplete: () => void (last = null),
  });
  const userRub = (x: number, y: number) => {
    if (demo.isActive() || demo.progress() === 0) {
      demo.kill();
      last = null;
    }
    rub(x, y);
  };

  const on = { passive: true };
  /** Arah tatapan karakter, mengikuti kursor atau jari. */
  const look = { x: 0, y: 0 };
  const lookAt = (x: number, y: number) => {
    look.x = clamp((x / width - (mobile ? 0.5 : 0.7)) * 2, -1, 1);
    look.y = clamp((y / height - 0.35) * 2, -1, 1);
  };
  addEventListener("pointermove", (e) => {
    lookAt(e.clientX, e.clientY);
    if (e.pointerType === "mouse") userRub(e.clientX, e.clientY);
  }, on);
  addEventListener("touchstart", (e) => { last = null; userRub(e.touches[0].clientX, e.touches[0].clientY); }, on);
  addEventListener("touchmove", (e) => userRub(e.touches[0].clientX, e.touches[0].clientY), on);
  root.addEventListener("pointerleave", () => void (last = null), on);
  addEventListener("resize", () => { resize(); if (sections.length) align(); }, on);
  listenForSteps(() => sections.length > 0, go);
  /* Scroll dari luar: bilah gulir, tautan menu, tombol Back. Setelah berhenti, dirapikan ke perhentian terdekat. */
  let settling = 0;
  addEventListener("scroll", () => {
    if (!sections.length) return;
    goTo(nearest());
    // Browser mengembalikan posisi scroll sesaat setelah halaman tampil. Itu bukan perjalanan.
    if (performance.now() - mountedAt < 400) current = -1;
    clearTimeout(settling);
    settling = window.setTimeout(() => sections.length && align(), 160);
  }, on);
  /* Pengguna keyboard: saat fokus masuk ke panel lain, halaman ikut ke sana. */
  document.addEventListener("focusin", (e) => {
    const i = sections.findIndex((s) => s.contains(e.target as Node));
    if (i < 0 || i === index) return;
    goTo(i);
    align();
  });

  /* ---------- Tetes yang mengalir ---------- */

  const drops = Array.from({ length: DROPS }, (_, i) => ({ x: Math.random(), y: 1.1 + i * 0.12, radius: random(4, 8), speed: 0, wait: random(0, 3) }));
  function flowDrops(dt: number) {
    drops.forEach((drop, i) => {
      drop.wait -= dt;
      if (drop.wait < 0) {
        drop.speed = Math.random() < 0.4 ? 0 : random(0.03, 0.19);
        drop.wait = random(0.4, 2.8);
      }
      drop.y -= drop.speed * dt;
      if (drop.y < -0.05) Object.assign(drop, { y: 1.05, x: Math.random() });
      u.drops.value[i].set(drop.x, drop.y, drop.radius, clear ? 0 : Math.min(1, u.fog.value * 1.6));
      if (drop.speed && !clear) dab(drop.x * width, (1 - drop.y) * height - drop.radius, drop.radius * 1.5);
    });
  }

  /* ---------- Putaran utama ---------- */

  /** Kalau perangkat kewalahan, ketajaman 3D diturunkan supaya gerakannya tetap halus. */
  let slowFrames = 0;
  let settledAt = 0;
  function adaptQuality(deltaMs: number) {
    // Detik-detik pertama selalu tersendat karena halaman masih memuat, jadi belum dihitung.
    if (performance.now() < settledAt || deltaMs > 250) return;
    slowFrames = clamp(slowFrames + (deltaMs > 26 ? 1 : -0.5), 0, 45);
    if (slowFrames < 45 || quality <= 0.5) return;
    slowFrames = 0;
    quality -= 0.25;
    resize();
  }

  let refog = 0;
  let panelsAt = -1;
  function tick(time: number, deltaMs: number) {
    if (document.hidden || !sections.length) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    adaptQuality(deltaMs);
    if (current < 0 || reduced) {
      current = lagged = index;
      velocity = 0;
    }
    // Pegas tanpa pantulan: mulai pelan, melaju, lalu berhenti pas. Tujuan boleh berubah di tengah jalan.
    const away = current - index;
    const push = velocity + glide * away;
    const decay = Math.exp(-glide * dt);
    current = clamp(index + (away + push * dt) * decay, 0, sections.length - 1);
    velocity = (velocity - glide * push * dt) * decay;
    if (Math.abs(current - index) < 0.0004 && Math.abs(velocity) < 0.004) {
      current = index;
      velocity = 0;
    }
    const follow = lagged + (current - lagged) * (1 - Math.exp(-dt * 14));
    lagged = Math.abs(follow - current) < 0.0004 ? current : follow;

    if (lagged !== panelsAt) {
      panelsAt = lagged;
      movePanels(lagged);
    }
    // Selama karakternya terlihat, adegan digambar terus karena ia bergerak.
    if (current !== drawn || (current < 1 && !reduced)) {
      drawn = current;
      drawScene(current);
      dirty = true;
    }
    if (clear) {
      cover("rgba(255,255,255,.12)");
      dirty = true;
    } else if ((refog += dt) > 0.11) {
      refog = 0;
      cover("rgba(0,0,0,.016)");
    }
    if (!reduced) {
      u.time.value = time;
      flowDrops(dt);
      dirty = true;
    }
    if (dirty) {
      wipeTexture.needsUpdate = true;
      glass.present();
      dirty = false;
    }
  }

  resize();

  return {
    mount() {
      sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
      frames = sections.map((s) => frameOf(s.dataset.scene as SceneName));
      panels = sections.map((s) => {
        const element = s.querySelector<HTMLElement>("[data-panel]")!;
        return { element, side: element.dataset.panel === "right" ? 1 : -1 };
      });
      firstProject = Math.max(0, sections.findIndex((s) => s.dataset.scene === "project-1"));
      index = nearest();
      current = drawn = panelsAt = -1;
      mountedAt = performance.now();
      settledAt = performance.now() + 2500;
      root.classList.add("stage-on");
      align();
      gsap.ticker.add(tick);
      tick(gsap.ticker.time, 16);
    },
    unmount() {
      gsap.ticker.remove(tick);
      sections = [];
      root.classList.remove("stage-on");
    },
    go,
    jump() {
      index = nearest();
      current = -1;
      tick(gsap.ticker.time, 16);
    },
    setClear(value) {
      clear = value;
      dirty = true;
    },
    /** Tombol rana turun lalu naik lagi. */
    pressShutter() {
      gsap.to(model.shutter.position, { y: 0.97, duration: 0.09, repeat: 1, yoyo: true, onUpdate: () => void (drawn = -1) });
    },
    screenRect() {
      camera.updateMatrixWorld();
      const points = model.screen.corners.map((corner) => corner.clone().project(camera));
      const xs = points.map((p) => ((p.x + 1) / 2) * width);
      const ys = points.map((p) => ((1 - p.y) / 2) * height);
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
    },
  };
}
