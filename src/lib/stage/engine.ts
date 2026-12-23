import { gsap } from "gsap";
import * as THREE from "three";
import { filmSize, glideGoal, glideToScene, prefersStill, step, stopGlide } from "@/lib/scroll";
import { buildCamera, SCREEN_ASPECT } from "./model";
import { listenForSteps } from "./pager";
import { blankScreen, glassPane, paint, projectWall, softLight } from "./textures";

export type Rect = { left: number; top: number; width: number; height: number };
/** Satu proyek di layar kamera: gambar utamanya dan gambar kecil yang melayang di sampingnya. */
export type FilmProject = { title: string; note: string; cover: string | null; side: string[] };
/** Wadah kanvas di film pembuka dan di bagian kontak. */
export type Places = { film: HTMLElement; end: HTMLElement; flash: HTMLElement; onScene: (scene: number) => void };

export type StageHandle = {
  mount: (places: Places) => void;
  unmount: () => void;
  pressShutter: () => void;
  /** Letak layar kamera di jendela browser saat ini. */
  screenRect: () => Rect;
};

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

/** `shift` menggeser gambar ke kanan dan `lift` ke atas, sebagai bagian dari ukuran layar. */
type Shot = { eye: number[]; at: number[]; shift: number; lift: number };
type Shots = Record<"hero" | "lens" | "turn" | "behind" | "screen" | "end", Shot>;

/** Sudut pandang tiap adegan. Karakter menghadap sumbu z positif, layar kamera menghadap sebaliknya. */
const desktop: Shots = {
  hero: { eye: [6.2, 4.4, 16], at: [0, 3, -1.2], shift: 0.15, lift: 0 },
  lens: { eye: [0.3, 0.3, 4.6], at: [0, 0, 0], shift: 0, lift: 0 },
  turn: { eye: [2.7, 2.5, -14.2], at: [-0.5, -0.15, -0.5], shift: 0.11, lift: 0 },
  behind: { eye: [1.1, 1.3, -9.2], at: [-0.5, -0.15, -0.5], shift: 0.11, lift: 0 },
  screen: { eye: [-0.42, -0.13, -2.35], at: [-0.42, -0.13, -0.5], shift: 0, lift: 0 },
  end: { eye: [-9, 1.4, 29], at: [0, -0.2, 0], shift: 0.2, lift: 0 },
};
const phone: Shots = {
  hero: { eye: [5, 4.4, 25.5], at: [0, 2.6, -1], shift: 0, lift: -0.02 },
  lens: { eye: [0.2, 0.2, 5.6], at: [0, 0, 0], shift: 0, lift: 0 },
  turn: { eye: [2.3, 2.1, -18.5], at: [-0.5, 0.1, -0.5], shift: 0, lift: 0.12 },
  behind: { eye: [0.7, 0.9, -13.5], at: [-0.5, 0.1, -0.5], shift: 0, lift: 0.12 },
  screen: { eye: [-0.42, -0.13, -2.6], at: [-0.42, -0.13, -0.5], shift: 0, lift: 0 },
  end: { eye: [-8, 1.6, 44], at: [0, -0.4, 0], shift: 0, lift: 0.13 },
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((done) => {
    const image = new Image();
    image.onload = image.onerror = () => done(image);
    image.src = src;
  });

/**
 * Membuat adegan 3D di dalam `canvas`. Halaman utama memasang dan melepasnya lewat mount dan unmount,
 * jadi 3D tidak dibuat ulang saat kembali dari halaman lain. Mengembalikan null kalau WebGL tidak tersedia.
 */
export async function createStage(canvas: HTMLCanvasElement, film: FilmProject[], orbit: string[], onProgress: (part: number) => void): Promise<StageHandle | null> {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const sources = [...new Set([...orbit, ...film.flatMap((p) => (p.cover ? [p.cover, ...p.side] : p.side))])];
  let finished = 0;
  const images = new Map<string, HTMLImageElement>();
  await Promise.all([
    document.fonts.ready,
    ...sources.map(async (src) => {
      images.set(src, await load(src));
      onProgress(++finished / sources.length);
    }),
  ]);

  const reduced = prefersStill();
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-familjen") || "sans-serif";
  const covers = film.map(({ title, note, cover }) => {
    if (!cover) return blankScreen(title, note, font);
    const image = images.get(cover)!;
    const texture = new THREE.Texture(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    // Bagian bawah gambar dipotong sedikit supaya pas dengan bentuk layar.
    texture.repeat.y = Math.min(1, image.naturalWidth / image.naturalHeight / SCREEN_ASPECT || 1);
    texture.offset.y = 1 - texture.repeat.y;
    return texture;
  });
  const orbitImages = orbit.map((src) => images.get(src)!);
  const model = buildCamera(renderer, font, [...covers, projectWall(orbitImages)]);
  const { scene, character, body, key } = model;
  /** Adegan terakhir: layar kamera memenuhi halaman. */
  const last = film.length + 1;

  /* ---------- Studio gelap ---------- */

  // Cahaya sekitar dikecilkan, lalu garis tepi karakter diterangi dari belakang.
  const dimmed = new Set<THREE.Material>();
  scene.traverse((object) => {
    const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (!material || !("envMapIntensity" in material) || dimmed.has(material)) return;
    dimmed.add(material);
    material.envMapIntensity *= 0.36;
    material.emissiveIntensity *= 0.35;
  });
  scene.background = paint(64, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#08090a");
    g.addColorStop(0.55, "#0f1214");
    g.addColorStop(1, "#050506");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const light = (color: number, x: number, y: number, z: number) => {
    const lamp = new THREE.DirectionalLight(color, 0);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return lamp;
  };
  const front = light(0xfff6ee, 5, 5, 11);
  const rimBlue = light(0x8fc1dd, 8, 5, -7);
  const rimWhite = light(0xf2f5f7, -8, 6, -6);
  const back = light(0xaec6d4, -5, 6, -9);
  const screenGlow = new THREE.PointLight(0xcfe4f0, 0, 14, 1.4);
  screenGlow.position.set(-0.4, 0.2, -2.2);
  scene.add(screenGlow);

  const haze = new THREE.MeshBasicMaterial({ map: softLight("rgba(86,122,143,.55)"), transparent: true, depthWrite: false });
  const glowPlane = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.renderOrder = -2;
    scene.add(mesh);
    return mesh;
  };
  const haloFront = glowPlane(new THREE.PlaneGeometry(34, 26), haze, 1, 3, -14);
  const haloBack = glowPlane(new THREE.PlaneGeometry(40, 26).rotateY(Math.PI), haze, -3, 1, 15);
  const floor = glowPlane(
    new THREE.PlaneGeometry(26, 15).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: softLight("rgba(150,180,198,.6)"), transparent: true, depthWrite: false }),
    0, -4.74, -1.6,
  );

  const specks = Float32Array.from({ length: 1080 }, (_, i) => (Math.random() - 0.5) * [26, 16, 22][i % 3] + [0, 3, -1][i % 3]);
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(specks, 3)),
    new THREE.PointsMaterial({ color: 0xc6dae6, size: 0.045, transparent: true, opacity: 0.5, depthWrite: false }),
  );
  scene.add(dust);

  /* ---------- Panel kaca berisi tampilan proyek ---------- */

  const paneTextures = new Map<string, THREE.Texture>();
  /** Lembar yang sedikit melengkung. */
  const pane = (src: string, size: number, bend: number) => {
    if (!paneTextures.has(src)) paneTextures.set(src, glassPane(images.get(src)!));
    const geometry = new THREE.PlaneGeometry(size, size * 0.6, 14, 1);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) position.setZ(i, -(position.getX(i) ** 2) * bend);
    return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: paneTextures.get(src), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  };

  const ring = new THREE.Group();
  ring.position.set(0, 4.3, -1.7);
  scene.add(ring);
  const ringPanes = orbit.map((src, i) => {
    const mesh = pane(src, 2.05 + (i % 3) * 0.28, 0.1);
    ring.add(mesh);
    return { mesh, angle: (i / orbit.length) * Math.PI * 2, y: [1.35, -0.2, -1.65][i % 3] + Math.sin(i * 7) * 0.3, radius: 4.5 + (i % 2) * 0.55 };
  });

  const beside = [[-2.25, 1.12, -1.5], [-2.45, -0.1, -2], [-2.1, -1.2, -1.7]];
  const sidePanes = film.map(({ side }) =>
    side.slice(0, beside.length).map((src, i) => {
      const mesh = pane(src, 1.3, 0.05);
      mesh.rotation.y = Math.PI;
      scene.add(mesh);
      return { mesh, home: beside[i] };
    }),
  );

  /* ---------- Ukuran dan sudut pandang ---------- */

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 90);
  const eye = new THREE.Vector3();
  const target = new THREE.Vector3();
  const mix = new THREE.Vector3();
  let places: Places | null = null;
  let width = 0;
  let height = 0;
  let mobile = false;
  let quality = 1;
  let stale = true;

  function fit() {
    const box = canvas.parentElement!;
    if (box.clientWidth === width && box.clientHeight === height) return;
    width = box.clientWidth;
    height = box.clientHeight;
    mobile = width <= 760;
    renderer.setPixelRatio(Math.max(0.75, Math.min(devicePixelRatio, mobile ? 1.5 : 1.6) * quality));
    renderer.setSize(width, height, false);
    stale = true;
  }

  function aim(a: Shot, b: Shot, t: number, lookX: number, lookY: number) {
    eye.fromArray(a.eye).lerp(mix.fromArray(b.eye), t);
    target.fromArray(a.at).lerp(mix.fromArray(b.at), t);
    camera.position.set(eye.x + lookX * 0.45, eye.y - lookY * 0.3, eye.z);
    camera.lookAt(target);
    camera.aspect = width / height;
    camera.setViewOffset(width, height, -lerp(a.shift, b.shift, t) * width, lerp(a.lift, b.lift, t) * height, width, height);
  }

  /** Kalau perangkat kewalahan, ketajaman 3D diturunkan supaya gerakannya tetap halus. */
  let slowFrames = 0;
  function adaptQuality(deltaMs: number) {
    if (deltaMs > 250) return;
    slowFrames = clamp(slowFrames + (deltaMs > 27 ? 1 : -0.5), 0, 50);
    if (slowFrames < 50 || quality < 0.6) return;
    slowFrames = 0;
    quality -= 0.2;
    width = 0;
  }

  /* ---------- Putaran utama ---------- */

  const look = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  let startedAt = 0;
  let mountedAt = 0;
  let sceneNow = -1;
  let drawnAt = -1;

  function frame(time: number, deltaMs: number) {
    if (document.hidden || !places) return;
    const at = scrollY / filmSize().height;
    const inEnd = places.end.getBoundingClientRect().top < innerHeight;
    if (!inEnd && at > last + 1.7) return;
    const box = inEnd ? places.end : places.film;
    if (canvas.parentElement !== box) {
      box.prepend(canvas);
      stale = true;
    }
    startedAt ||= time;
    mountedAt ||= time;
    // Detik-detik pertama selalu tersendat karena halaman masih memuat, jadi belum dihitung.
    if (time - mountedAt > 3) adaptQuality(deltaMs);
    fit();

    const follow = 1 - Math.exp(-Math.min(deltaMs, 50) / 160);
    look.smoothX += (look.x - look.smoothX) * follow;
    look.smoothY += (look.y - look.smoothY) * follow;
    const lookX = reduced ? 0 : look.smoothX;
    const lookY = reduced ? 0 : look.smoothY;
    const t = reduced ? 1 : time - startedAt;
    const position = clamp(at, 0, last);

    if (Math.round(position) !== sceneNow) {
      sceneNow = Math.round(position);
      places.onScene(sceneNow);
    }
    // Di akhir film, bingkainya mengecil menjadi kartu.
    const shrink = ease((at - last) / 0.5);
    places.film.style.clipPath = shrink > 0 ? `inset(${shrink * 14}px ${shrink * 16}px round ${shrink * 30}px)` : "";
    // Kilat kamera menutupi perpindahan dari depan ke belakang karakter.
    const burst = inEnd || reduced ? 0 : Math.exp(-(((position - 0.52) / 0.085) ** 2));
    places.flash.style.opacity = burst > 0.01 ? (burst * 0.92).toFixed(3) : "0";

    if (reduced && !stale && drawnAt === at) return;
    drawnAt = at;
    stale = false;

    draw(position, inEnd, t, lookX, lookY);
    document.documentElement.classList.add("stage-on");
  }

  function draw(position: number, inEnd: boolean, t: number, lookX: number, lookY: number) {
    const shots = mobile ? phone : desktop;
    const behind = !inEnd && position > 0.52;
    const into = position - film.length;

    const { bob, press } = character.update(t, behind ? 0 : clamp(lookX * 1.2, -1, 1), lookY);
    const { group, arms, flash } = character;
    model.shutter.position.y = 1.04 - press * 0.06 - shutter.down;
    body.position.y = bob;
    arms.visible = !behind;
    if (behind) {
      // Karakter pindah ke latar depan, menoleh ke layar kamera.
      const away = ease((into - 0.1) / 0.6);
      flash.visible = false;
      group.scale.setScalar(0.47);
      group.position.set((mobile ? 0.75 : 2.15) + away * 4, (mobile ? -4 : -1.4) + bob, -3.7);
      group.rotation.y = -1.1;
      body.rotation.set(Math.sin(t * 0.7) * 0.02, Math.sin(t * 0.5) * 0.035 * (1 - away), 0);
    } else {
      group.scale.setScalar(1);
      group.position.set(0, bob, 0);
      group.rotation.y = 0;
      body.rotation.set(0, 0, 0);
    }

    if (inEnd) aim(shots.end, shots.end, 0, lookX * 2, lookY);
    else if (!behind) aim(shots.hero, shots.lens, ease(position / 0.6) ** 1.5, lookX, lookY);
    else if (position < 1) aim(shots.turn, shots.behind, ease((position - 0.46) / 0.54), lookX, lookY);
    else {
      const free = 1 - clamp(into);
      aim(shots.behind, shots.screen, ease(into), lookX * free, lookY * free);
    }

    const picture = clamp(position - 1, 0, film.length);
    model.screen.show(into > 0 ? film.length - 1 + ease(into * 1.6) : picture);

    key.intensity = behind ? 0.25 : 0.9;
    front.intensity = behind ? 0 : 2.1;
    rimBlue.intensity = behind ? 0.5 : 5;
    rimWhite.intensity = behind ? 0.7 : 3.4;
    back.intensity = behind ? 0.4 : 0;
    screenGlow.intensity = behind ? 26 : 0;
    haloFront.visible = !behind;
    haloBack.visible = behind;
    floor.visible = inEnd;
    dust.visible = into < 0.4;
    dust.rotation.y = t * 0.012;

    /* Panel mengitari kepala. Yang tepat di depan wajah dibuat hilang. */
    ring.visible = !behind;
    const seen = inEnd ? 0.55 : clamp(1 - (position - 0.18) / 0.25);
    const open = reduced ? 1 : ease((t - 0.2) / 1.8);
    const facing = Math.atan2(camera.position.x, camera.position.z);
    ringPanes.forEach(({ mesh, angle, y, radius }, i) => {
      const a = angle + t * 0.07;
      const r = radius * lerp(0.55, 1, open) * (1 + (inEnd ? 0 : position) * 0.6);
      const toward = Math.cos(a - facing);
      mesh.position.set(Math.sin(a) * r, y + Math.sin(t * 0.6 + i * 1.7) * 0.12 - lookY * 0.15, Math.cos(a) * r);
      mesh.rotation.y = a;
      mesh.material.opacity = seen * open * lerp(0.92, 0, ease((toward - 0.66) / 0.2)) * lerp(0.75, 1, ease((toward + 1) / 1.4));
      mesh.renderOrder = toward < 0 ? -1 : 10;
    });

    sidePanes.forEach((group, n) => {
      const near = behind ? ease(1 - Math.abs(position - 1 - n) * 2.2) : 0;
      const spread = 1.5 - near * 0.5;
      const size = mobile ? 0.62 : 1;
      group.forEach(({ mesh, home: [x, y, z] }, i) => {
        mesh.visible = near > 0;
        mesh.position.set(-0.42 + (x + 0.42) * spread * size, y * spread * (mobile ? 1.5 : 1) + Math.sin(t * 0.9 + i * 2.1) * 0.05, z);
        mesh.scale.setScalar(size);
        mesh.rotation.z = Math.sin(t * 0.5 + i * 2.1) * 0.03;
        mesh.material.opacity = near * 0.94;
        mesh.renderOrder = 12;
      });
    });

    renderer.render(scene, camera);
  }

  /* ---------- Masukan ---------- */

  const shutter = { down: 0 };
  const passive = { passive: true };
  addEventListener("pointermove", (e) => {
    look.x = (e.clientX / innerWidth) * 2 - 1;
    look.y = (e.clientY / innerHeight) * 2 - 1;
  }, passive);

  /** Benar selama halaman masih di film, atau sedang meluncur kembali ke sana. */
  const inFilm = () => {
    if (!places) return false;
    const end = filmSize().height * last - 2;
    return scrollY < end || (glideGoal() ?? Infinity) <= end + 2;
  };
  listenForSteps(inFilm, step);
  // Di luar film, scroll sepenuhnya milik pengunjung: luncuran dari tombol berhenti begitu mereka menggulir sendiri.
  for (const type of ["wheel", "touchstart"]) addEventListener(type, () => { if (places && !inFilm()) stopGlide(); }, passive);

  let settling = 0;
  addEventListener("scroll", () => {
    clearTimeout(settling);
    if (!places || glideGoal() !== null || !inFilm()) return;
    settling = window.setTimeout(() => {
      const at = scrollY / filmSize().height;
      if (places && glideGoal() === null && inFilm() && Math.abs(at - Math.round(at)) > 0.01) glideToScene(Math.round(at));
    }, 180);
  }, passive);

  return {
    mount(next) {
      places = next;
      sceneNow = -1;
      mountedAt = 0;
      stale = true;
      next.film.prepend(canvas);
      gsap.ticker.add(frame);
      frame(gsap.ticker.time, 16);
    },
    unmount() {
      gsap.ticker.remove(frame);
      clearTimeout(settling);
      stopGlide();
      canvas.remove();
      places = null;
    },
    /** Tombol rana turun lalu naik lagi. */
    pressShutter() {
      gsap.to(shutter, { down: 0.07, duration: 0.09, repeat: 1, yoyo: true, onUpdate: () => void (stale = true) });
    },
    screenRect() {
      const box = canvas.getBoundingClientRect();
      camera.updateMatrixWorld();
      body.updateWorldMatrix(true, false);
      const points = model.screen.corners.map((corner) => corner.clone().applyMatrix4(body.matrixWorld).project(camera));
      const xs = points.map((p) => box.left + ((p.x + 1) / 2) * box.width);
      const ys = points.map((p) => box.top + ((1 - p.y) / 2) * box.height);
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
    },
  };
}
