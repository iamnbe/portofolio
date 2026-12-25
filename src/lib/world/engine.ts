import { CatmullRomCurve3, DirectionalLight, DoubleSide, MathUtils, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Timer, TubeGeometry, Vector2, Vector3, WebGLRenderer } from "three";
import { SPAN } from "../bits";
import { makeActors } from "./actors";
import { makeAircraft } from "./aircraft";
import { type BoardInfo, makeBillboards } from "./billboard";
import { type CardInfo, makeDeck } from "./deck";
import { aim, along, makeView, mixView, type Pose, type Slot, solve, type View } from "./director";
import { makeFlight } from "./flight";
import { MAGENTA, makeFlash, makeRings, makeSparks } from "./fx";
import { lightAt, makeLight } from "./light";
import { loadModel, SPACING } from "./model";
import { makePeople } from "./people";
import { applyLight, floorMaterial, shared } from "./shading";
import { makeTiles } from "./tiles";

export type Stop = { n: number; hour: number; chatter: string[] };
export type Setup = {
  canvas: HTMLCanvasElement;
  sky: HTMLElement;
  /** Salinan langit di balik teks. */
  scrim: HTMLElement;
  /** Salinan langit di balik bilah atas, supaya teks yang lewat di bawahnya memudar. */
  veil: HTMLElement;
  bubbles: HTMLElement[];
  /** Dari yang pertama dikunjungi. */
  stops: Stop[];
  next: { sign: [string, string]; chatter: string[] };
  cards: CardInfo[];
  /** Papan foto dan video Nathan, dan ucapan di sekitarnya. */
  me: BoardInfo & { pilot: string[]; chatter: string[] };
  screens: string[];
  still: boolean;
  onPart: (part: number) => void;
  /** Dipanggil sekali, saat papannya hampir selesai tersusun dan teks pembukanya boleh tampil. */
  onOpen: () => void;
  onSection: (key: string) => void;
  /** `top` adalah warna langit paling atas, dipakai untuk bilah status di HP. */
  onHour: (hour: number, dark: boolean, top: string) => void;
  onSecret: (n: number) => void;
  onCard: (index: number) => void;
  /** Foto yang baru menghadap depan, 0 sampai 2, dan apakah videonya berhenti. */
  onSide: (side: number) => void;
  onFilm: (paused: boolean) => void;
  onOpenCard: (index: number) => void;
  onPick: (n: number) => void;
  onFlight: (info: { taken: number; total: number; seconds: number; finished: boolean; over: number | null }) => void;
};

const LIFT = 5.2;
/** Seberapa dalam tetangga depan merunduk supaya tidak menutupi petak yang sedang dilihat. */
const DUCK: Record<string, number> = { p12: 9, p11: 2.5, p10: 5, p9: 5, p4: 3, p3: 3, p2: 9, p1: 7 };
const { clamp, smoothstep, lerp } = MathUtils;
/** Arah pandang ke papan foto, dan seberapa jauh papannya di belakang pusat kota. */
const ME = { az: 16, back: 35.5 };
/** Penanda balon ucapan yang keluar dari pesawat, bukan dari orang di petak. */
const PILOT = 9999;
const CROWD = ["Tap the board. It taps back.", "Is that a plane?", "Look up.", "Try looking from above.", "He built all of this?", "The sun can be moved, you know."];

export async function createWorld(setup: Setup) {
  const { canvas, sky, scrim, veil, bubbles, stops, still } = setup;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const small = Math.min(innerWidth, innerHeight) < 620;
  const root = getComputedStyle(document.documentElement);
  const font = root.getPropertyValue("--font-display") || "sans-serif";

  const [model] = await Promise.all([loadModel(renderer, "/world", small ? "light-hp.webp" : "light.webp", setup.onPart), document.fonts.load(`500 80px ${font}`).catch(() => null)]);
  const scene = new Scene();
  const camera = new PerspectiveCamera(22, 1, 1, 400);
  const plots = [...model.plots.values()];
  const tileOf = (n: number) => `p${n}`;
  for (const p of plots) scene.add(p.tile);

  const sun = new DirectionalLight("#ffffff", Math.PI);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1536 : 2048);
  sun.shadow.radius = small ? 2 : 2.6;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const half = SPACING * 2.5 - 0.5;
  const floor = new Mesh(new PlaneGeometry(300, 300).rotateX(-Math.PI / 2), floorMaterial(half));
  floor.position.y = -1.55;
  floor.receiveShadow = true;
  floor.renderOrder = -1;
  scene.add(floor);

  const rings = makeRings(22);
  const sparks = makeSparks();
  const flash = makeFlash();
  const people = makePeople(plots);
  const tiles = makeTiles(plots);
  const plane = makeAircraft(model.plane);
  const textures = new TextureLoader();
  const screens = setup.screens.map((src) => { const t = textures.load(src); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; });
  const actors = makeActors(model.plots, { rings, sparks, flash, people }, screens, font);
  actors.sign(...setup.next.sign);
  const deck = makeDeck(setup.cards, font);
  const boards = makeBillboards(setup.me, still);
  boards.group.rotation.y = MathUtils.degToRad(ME.az);
  boards.group.position.set(-Math.sin(boards.group.rotation.y) * ME.back, -1.55, -Math.cos(boards.group.rotation.y) * ME.back);
  boards.photo.position.x = -6.6;
  boards.photo.rotation.y = 0.09;
  boards.film.position.set(10.6, 0, 1.6);
  boards.film.rotation.y = -0.2;
  boards.group.updateMatrixWorld();
  const flight = makeFlight(plots.filter((p) => p.empty), rings, sparks);
  scene.add(...people.meshes, plane.root, plane.scarf, rings.group, sparks.points, flash.sprite, deck.group, boards.group, flight.group);

  /* ---------- Garis rute: satu tarikan dari petak 13 sampai petak 1 ---------- */

  const order = stops.map((s) => model.plots.get(tileOf(s.n))!);
  const line = new CatmullRomCurve3(order.map((p) => new Vector3(p.x, 8.6, p.z)), false, "catmullrom", 0.12);
  const routeMaterial = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { uTo: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: "varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uTo, uAlpha; varying float vU; void main(){ if (vU > uTo) discard; float dash = step(0.38, fract(vU * 96.0)); if (dash < 0.5) discard; gl_FragColor = vec4(0.753, 0.165, 0.412, uAlpha); }",
  });
  const route = new Mesh(new TubeGeometry(line, 260, 0.1, 6), routeMaterial);
  route.renderOrder = 4;
  route.frustumCulled = false;
  scene.add(route);

  /* ---------- Sudut pandang tiap bagian ---------- */

  const origin = new Vector3();
  const spot = new Map<string, Vector3>();
  for (const p of plots) spot.set(p.id, new Vector3(p.x, p.rest, p.z));
  /**
   * Di layar tegak, model menempati ruang yang tersisa di atas teksnya. Tinggi teks berbeda-beda di tiap HP
   * dan tiap bagian, jadi diukur langsung. Hasilnya piksel dari atas layar.
   */
  const HEADER = 68;
  function textTop(k: string) {
    const el = elements.find((e) => e.key === k)?.el;
    if (!el) return height * 0.55;
    if (k === "index") return innerHeight * 0.44;
    const copy = el.querySelector<HTMLElement>(".hero-copy");
    if (copy) return copy.offsetTop;
    const [pin, panel] = [el.querySelector<HTMLElement>(".pin"), el.querySelector<HTMLElement>(".panel")];
    if (!pin || !panel) return height * 0.55;
    return pin.offsetHeight - parseFloat(getComputedStyle(pin).paddingBottom) - panel.offsetHeight;
  }
  /** Kotak di layar dari bawah tombol atas sampai sedikit di atas teks bagian `k`. */
  const room = (k: string, l: number, r: number, over = 0): Pose["box"] => [l, HEADER / height, r, Math.max(0.24, (textTop(k) - 12) / height + over)];
  const wideBox = (narrow: boolean): Record<string, Pose> => {
    const title = narrow ? elements.find((e) => e.key === "hero")?.el.querySelector("h1") : null;
    // Atap panggung menyentuh sisi bawah nama, dan papannya berlanjut ke balik teks
    const under = title ? (title.offsetTop + title.offsetHeight) / height : 0.3;
    const pose = (at: Vector3, az: number, el: number, w: number, h: number, box: Pose["box"], haze: Pose["haze"] = [1.05, 1.9]): Pose => ({ at, az, el, w, h, box, haze });
    const n = narrow;
    // Jendela yang hampir persegi: modelnya digeser ke kanan supaya tidak menyentuh teks
    const square = !n && width / height < 1.5;
    const list: Record<string, Pose> = {
      hero: pose(new Vector3(0, 1, 0), n ? 38 : 36, n ? 33 : 25, n ? 58 : 68, 34, n ? [-0.34, under + (width * 0.08) / height, 1.3, under + (width * 1.08) / height] : [square ? 0.36 : 0.31, 0.26, 1.21, 0.98], [1.1, 2.2]),
      me: pose(boards.group.localToWorld(new Vector3(n ? 0.1 : 0.4, n ? 15 : 14.4, 0)), n ? ME.az - 3 : ME.az, n ? 7 : 8, n ? 38 : 37, n ? 31 : 34, n ? room("me", 0, 1, 0.03) : [square ? 0.46 : 0.42, Math.max(0.1, 66 / height), 1.01, 0.97], [1.2, 2.4]),
      deck: pose(new Vector3(0, 0, 0), n ? 52 : 50, 42, 62, 44, n ? [0, 0.42, 1, 1.02] : [0.3, 0.42, 1.16, 1.25], [0.62, 1.12]),
      route: pose(new Vector3(6, 1, -2), n ? 40 : 38, n ? 31 : 27, 46, 30, n ? room("route", -0.3, 1.24, 0.05) : [0.34, 0.12, 1.12, 0.98], [1.1, 2.2]),
      reveal: pose(origin, 0, 89.95, 58, 58, n ? room("reveal", 0.03, 0.97) : [square ? 0.47 : 0.36, 0.09, square ? 0.98 : 1, 0.93], [2, 4]),
      index: pose(origin, 0, 89.95, 58, 58, n ? room("index", 0.06, 0.94) : [0.02, 0.12, 0.46, 0.9], [2, 4]),
      about: pose(new Vector3(-5, 0, 6), -30, 17, 60, 26, n ? [-0.3, 0.02, 1.3, 0.4] : [0.36, 0.3, 1.16, 0.92], [0.12, 1.02]),
      contact: pose(spot.get("o14")!.clone().add(new Vector3(0, 4.5 + 1.5, 0)), n ? -16 : -23, n ? 20 : 17, n ? 13.6 : 12.6, 8.4, n ? room("contact", 0, 1) : [0.45, 0.14, 1.03, 0.9], [1.15, 2.4]),
    };
    const turns = [26, 22, 28, 21, 25, 19, 30, 24, 21, 26, 22, 27, 25];
    order.forEach((p, i) => {
      list[`stop:${stops[i].n}`] = pose(new Vector3(p.x, LIFT + 1.9, p.z), n ? turns[i] - 4 : turns[i], n ? 27 : 23, 14.3, 11.6, n ? room(`stop:${stops[i].n}`, 0, 1, 0.03) : [square ? 0.43 : 0.37, 0.09, square ? 1.02 : 1.0, 0.95], [1.12, 2.5]);
    });
    return list;
  };

  /* ---------- Keadaan ---------- */

  let width = 0;
  let height = 0;
  let ratio = 1;
  let narrow = false;
  let poses: Record<string, Pose> = {};
  let cardRoom: Pose["box"] = [0.05, 0.1, 0.95, 0.47];
  let slots: Slot[] = [];
  let clockHours: number[] = [];
  let elements: { key: string; el: HTMLElement }[] = [];
  let quality = 1;
  let scroll = scrollY;
  let u = 0;
  let key = "";
  let intro = still ? 0 : 1;
  let introAt = -1;
  let opened = false;
  let dealAt = 0;
  let up = 0;
  let wantUp = 0;
  let flying = false;
  let flyMix = 0;
  let manual: number | null = null;
  let hour = 10;
  let hourShown = -1;
  let flipped = false;
  let hover: number | null = null;
  let frameCount = 0;
  let slow = 0;
  let running = false;
  let loader: DOMRect | null = null;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, inside: false, free: false, moved: false };
  /** Petak di bawah mouse, sedikit terangkat supaya jelas bisa diketuk. */
  let under: string | null = null;
  let cursor = "";
  /** Titik di layar yang diikuti pesawat di mode terbang. */
  let lead: { x: number; y: number } | null = null;
  /** Lompatan ke bagian yang jauh: kamera terbang langsung dari pandangan lama ke yang baru. */
  const leap = { from: makeView(), t: 1 };
  const orbit = { x: 0, want: 0, speed: 0 };
  const light = makeLight();
  const now = makeView();
  const a = makeView();
  const b = makeView();
  const target = new Vector3();
  const goalA = new Vector3();
  const goalB = new Vector3();
  const v = new Vector3();
  const clock = new Timer();
  let time = 0;

  /** Jam pengunjung. Tepat saat langitnya berganti warna, dibulatkan ke sisi yang teksnya jelas. */
  const visitorHour = () => {
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    return h > 17.9 && h < 18.3 ? 18.3 : h > 5.3 && h < 5.7 ? 5.7 : h;
  };
  const hoursFor: Record<string, number> = { route: 8.8, reveal: 8.4, index: 9.6, about: 16.9, contact: 6.35 };
  for (const s of stops) hoursFor[`stop:${s.n}`] = s.hour;

  /** Benar selama halaman utamanya masih terpasang. Saat berpindah ke halaman proyek, dunianya dibekukan apa adanya. */
  const attached = () => !elements.length || elements[0].el.isConnected;
  function measure() {
    if (!attached()) return;
    if (width) { poses = wideBox(narrow); cardRoom = room("deck", 0.05, 0.95); lowest(); }
    slots = elements.map(({ key: k, el }) => { const r = el.getBoundingClientRect(); return { key: k, top: r.top + scrollY, bottom: r.bottom + scrollY }; });
    const start = visitorHour();
    let last = start;
    // Jam selalu bergerak maju di sepanjang halaman, jadi matahari tidak pernah mundur saat digulir turun.
    clockHours = slots.map(({ key: k }, i) => {
      if (i === 0 || k === "me" || k === "deck") return start;
      let h = hoursFor[k] ?? last % 24;
      while (h < last) h += 24;
      return (last = h);
    });
  }
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const r = Math.max(0.7, Math.min(devicePixelRatio || 1, small ? 2 : 1.75) * quality);
    if (w === width && h === height && r === ratio) return;
    width = w;
    height = h;
    ratio = r;
    narrow = w / h < 0.86;
    renderer.setPixelRatio(r);
    renderer.setSize(w, h, false);
    shared.uSize.value.set(w * r, h * r);
    measure();
  }

  /* ---------- Balon ucapan ---------- */

  const talk = bubbles.map((el) => ({ el, who: -1, until: 0, text: "" }));
  /** Balon ucapan dan model berhenti di atas teks bagian yang sedang dilihat. */
  let talkFloor = 9999;
  let covered = false;
  function lowest() {
    const top = narrow ? textTop(key) : height * 0.96;
    talkFloor = top - 6;
    scrim.style.setProperty("--from", `${Math.round(top)}px`);
    // Di bagian profil tirainya lebih sempit, supaya fotonya tidak ikut memudar
    const square = width / height < 1.5;
    scrim.style.setProperty("--hold", key === "me" && square ? "36%" : "26%");
    scrim.style.setProperty("--edge", key === "me" ? (square ? "57%" : "45%") : "54%");
    scrim.style.setProperty("--fade", key === "me" ? "40px" : "74px");
  }
  /** 0 belum disapa, positif jam sapaannya, negatif sudah. */
  let greetAt = 0;
  let talkAt = 4;
  let talkTurn = 0;
  function speak(who: number, text: string, seconds = 3.4) {
    // Satu orang hanya punya satu balon
    const free = talk.find((b2) => b2.who === who) ?? talk.find((b2) => b2.until < time) ?? talk[0];
    Object.assign(free, { who, text, until: time + seconds });
    free.el.textContent = text;
    free.el.dataset.on = "1";
  }
  function chat() {
    for (const t of talk) if (t.who >= 0) {
      const hidden = t.who === PILOT && boards.group.worldToLocal(goalA.copy(plane.position)).z < 1;
      (t.who === PILOT ? plane.headAt(v) : people.headOf(t.who, v)).project(camera);
      const x = ((v.x + 1) / 2) * width;
      const y = ((1 - v.y) / 2) * height;
      const off = hidden || t.until < time || v.z > 1 || x < 20 || x > width - 20 || y < 70 || y > talkFloor;
      if (off) { t.el.dataset.on = "0"; if (t.until < time) t.who = -1; continue; }
      t.el.dataset.on = "1";
      const hold = Math.min(width - 24 - t.el.offsetWidth / 2, Math.max(24 + t.el.offsetWidth / 2, x));
      t.el.style.transform = `translate(${hold.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      t.el.style.setProperty("--tail", `${(x - hold).toFixed(1)}px`);
    }
    if (time < talkAt || flying || up > 0.3) return;
    const stop = stops.find((s) => key === `stop:${s.n}`);
    if (key === "me") {
      // Sapaan pilotnya selalu yang pertama
      if (greetAt >= 0) return;
      // Pilotnya dan orang-orang di petak belakang bergantian bicara
      const crowd = [...people.ofPlot("o2"), ...people.ofPlot("o1"), ...people.ofPlot("o14"), ...people.ofPlot("p13")];
      const mine = talkTurn % 2 === 0;
      const list = mine ? setup.me.pilot : setup.me.chatter;
      speak(mine ? PILOT : crowd[Math.floor(Math.random() * crowd.length)], list[Math.floor(talkTurn++ / 2) % list.length]);
      talkAt = time + 4 + Math.random() * 2;
      return;
    }
    const lines = stop ? stop.chatter : key === "contact" ? setup.next.chatter : key === "hero" ? CROWD : null;
    if (!lines) return;
    talkAt = time + 3.2 + Math.random() * 2;
    const ids = stop ? people.ofPlot(tileOf(stop.n)) : key === "contact" ? people.ofPlot("o14") : narrow ? [...people.ofPlot("p9"), ...people.ofPlot("p7"), ...people.ofPlot("p10")] : [...people.ofPlot("p9"), ...people.ofPlot("p7"), ...people.ofPlot("p10"), ...people.ofPlot("p2"), ...people.ofPlot("o11")];
    speak(ids[Math.floor(Math.random() * ids.length)], lines[talkTurn++ % lines.length]);
  }

  /* ---------- Tujuan pesawat ---------- */

  function planeGoal(k: string, out: Vector3) {
    if (k.startsWith("stop:")) {
      const p = model.plots.get(tileOf(+k.slice(5)))!;
      const s = time * 0.5 + p.x;
      return out.set(p.x + Math.cos(s) * 7, tiles.liftOf(p.id) + 5.4 + Math.sin(s * 0.7) * 0.8, p.z - Math.sin(s) * 6.6 - 0.8);
    }
    if (k === "reveal" || k === "index") return line.getPoint((time * 0.045) % 1, out).setY(13);
    if (k === "contact") { const p = model.plots.get("o14")!; return p.content.localToWorld(out.set(...p.marks.park[0])); }
    // Mengitari kedua papan: lewat di depannya, lalu menghilang di belakangnya
    if (k === "me") { const s = time * 0.46; const near = Math.sin(s); return boards.group.localToWorld(out.set(1 + Math.cos(s) * 21, 17 + near * 2.2 + Math.sin(s * 3) * 1.2, near * (near > 0 ? 36 : 8))); }
    if (k === "deck") { const s = time * 0.24; return out.set(Math.cos(s) * 26, 13, -Math.sin(s) * 26); }
    const s = time * 0.2 + 2.2;
    return out.set(Math.cos(s) * (narrow ? 14 : 21), 11.5 + Math.sin(s * 2) * 1.2, -Math.sin(s) * (narrow ? 14 : 17) + 3);
  }

  /* ---------- Putaran utama ---------- */

  const smooth = (rate: number, dt: number) => (still ? 1 : 1 - Math.exp(-rate * dt));

  function step(dt: number) {
    time += dt;
    resize();
    const vh = innerHeight;
    const jumped = Math.abs(scrollY - scroll) > vh * 3.2;
    if (jumped) {
      if (!still && intro < 0.01) { Object.assign(leap.from, now, { at: now.at.clone() }); leap.t = 0; }
      scroll = scrollY;
    }
    // Papannya bergeser di bawah mouse yang diam
    if (scroll !== scrollY) pointer.moved = pointer.inside;
    scroll += (scrollY - scroll) * smooth(9, dt);
    if (Math.abs(scroll - scrollY) < 0.4) scroll = scrollY;
    u = along(slots, scroll + vh * 0.5, vh * SPAN);
    const i = Math.floor(u);
    const j = Math.min(slots.length - 1, i + 1);
    const f = u - i;
    // Untuk yang meminta gerakan dikurangi, pandangan berpindah langsung tanpa kamera yang melayang
    const e = still ? Math.round(f) : f * f * (3 - 2 * f);
    const ka = slots[i]?.key ?? "hero";
    const kb = slots[j]?.key ?? ka;
    const current = f < 0.5 ? ka : kb;
    if (current !== key) {
      key = current;
      setup.onSection(key);
      const walking = key.startsWith("stop:");
      covered = walking || key === "contact" || key === "route" || key === "me" || key === "deck" || (narrow && key === "hero");
      lowest();
      veil.dataset.on = (key === "index" && !narrow) || key === "about" ? "1" : "0";
      if (walking) talkAt = time + 1.1;
      for (const t of talk) t.until = Math.min(t.until, time);
    }
    const weight = (k: string) => (k === ka ? 1 - e : 0) + (k === kb && j !== i ? e : 0);

    /* Pembukaan: petak 0 dan 1 yang teracak terlihat dari atas, lalu pulang ke tempatnya sambil berbalik. */
    if (dealAt > 0 && (dealAt -= dt) <= 0) tiles.flipAll(0, 0, 0, 0.045);
    if (intro > 0) {
      if (introAt < 0) introAt = time;
      const p = clamp((time - introAt - 0.95) / 2.7, 0, 1);
      intro = 1 - (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
      if (scrollY > vh * 0.25) introAt -= dt * 2;
    }

    if (!opened && intro < 0.22) { opened = true; setup.onOpen(); }
    // Selama pembukaan papannya tampil utuh, belum ditutupi di balik teks
    const cover = covered && intro < 0.3 ? "1" : "0";
    if (scrim.dataset.on !== cover) scrim.dataset.on = cover;

    /* Petak */
    const lifts: Record<string, number> = {};
    for (const s of stops) {
      const w = smoothstep(weight(`stop:${s.n}`), 0.15, 0.95) * (1 - up);
      if (!w) continue;
      lifts[tileOf(s.n)] = LIFT * w + (lifts[tileOf(s.n)] ?? 0);
      const front = tileOf(s.n - 1);
      if (DUCK[front]) lifts[front] = -DUCK[front] * w + (lifts[front] ?? 0);
    }
    lifts.o14 = (4.5 * smoothstep(weight("contact"), 0.15, 0.95) - 6 * smoothstep(weight("stop:13"), 0.15, 0.95)) * (1 - up);
    if (hover !== null && (key === "index" || key === "reveal")) lifts[tileOf(hover)] = 5;
    feel();
    if (under) lifts[under] = (lifts[under] ?? 0) + (key === "hero" || key === "route" ? 1.4 : 0.5);
    if (flyMix > 0.5) for (const k in lifts) lifts[k] = 0;
    tiles.raise(lifts);
    const bits = weight("reveal") + weight("index") > 0.52 && !flying;
    if (bits !== flipped) { flipped = bits; tiles.flipAll(bits ? 1 : 0, bits ? -22 : 0, bits ? 22 : 0); }
    tiles.update(time, dt);
    for (const p of plots) p.tile.updateMatrixWorld();

    /* Cahaya */
    const auto = lerp(clockHours[i] ?? 10, clockHours[j] ?? 10, e);
    if (jumped) hour = auto - (((((auto - hour) % 24) + 36) % 24) - 12);
    if (manual === null) hour += (auto - hour) * (Math.abs(auto - hour) > 200 ? 1 : smooth(6, dt));
    else { let d = manual - (((hour % 24) + 24) % 24); if (d > 12) d -= 24; if (d < -12) d += 24; hour += d * smooth(9, dt); }
    lightAt(hour, light);
    applyLight(light);
    const shown = Math.round(light.hour * 12) / 12;
    if (shown !== hourShown) {
      hourShown = shown;
      sky.style.background = scrim.style.background = veil.style.background = `linear-gradient(#${light.top.getHexString()}, #${light.low.getHexString()})`;
      setup.onHour(shown % 24, light.dark, `#${light.top.getHexString()}`);
    }

    /* Kamera */
    const aspect = width / height;
    solve(poses[ka] ?? poses.hero, aspect, a);
    solve(poses[kb] ?? poses.hero, aspect, b);
    mixView(a, b, e, now);
    // Di antara dua petak kamera sedikit mundur, seperti pesawat yang menanjak
    if (ka.startsWith("stop:") && kb.startsWith("stop:")) { const hop = Math.sin(e * Math.PI); now.dist *= 1 + hop * 0.42; now.el += hop * 7; }
    if (!still && (ka === "hero" || kb === "hero")) now.az += Math.sin(time * 0.09) * 4 * weight("hero");
    pointer.sx += (pointer.x - pointer.sx) * smooth(3.4, dt);
    pointer.sy += (pointer.y - pointer.sy) * smooth(3.4, dt);
    orbit.x += (orbit.want - orbit.x) * smooth(8, dt);
    if (!orbiting) orbit.want *= Math.exp(-dt * 0.7);
    const flat = 1 - smoothstep(now.el, 60, 85);
    now.az += (orbit.x + (narrow ? 0 : pointer.sx * 3.2)) * flat;
    now.el += (narrow ? 0 : -pointer.sy * 1.6) * flat;
    if (leap.t < 1) {
      leap.t = Math.min(1, leap.t + dt / 1.7);
      const k = leap.t < 0.5 ? 4 * leap.t ** 3 : 1 - (-2 * leap.t + 2) ** 3 / 2;
      const hop = Math.sin(k * Math.PI);
      mixView(leap.from, now, k, now);
      now.dist *= 1 + hop * 0.6;
      now.el = lerp(now.el, 58, hop * 0.45);
    }
    up += (wantUp - up) * smooth(4.5, dt);
    if (up > 0.002) { solve(poses.reveal, aspect, b); mixView(now, b, up * up * (3 - 2 * up), now); }
    flyMix += ((flying ? 1 : 0) - flyMix) * smooth(3, dt);
    if (flyMix > 0.002) {
      const p: Pose = { at: v.copy(plane.position).setY(4.6).multiplyScalar(0.84).clone(), az: 0, el: narrow ? 58 : 47, w: narrow ? 23 : 40, h: narrow ? 34 : 24, box: [0, narrow ? 0.04 : 0, 1, narrow ? 0.92 : 1], haze: [1.3, 2.6] };
      solve(p, aspect, b);
      mixView(now, b, flyMix, now);
    }
    if (intro > 0.001) {
      const box: Pose["box"] = loader ? [loader.left / width, loader.top / height, loader.right / width, loader.bottom / height] : [0.3, 0.3, 0.7, 0.7];
      solve({ at: origin, az: 0, el: 89.95, w: 54, h: 54, box, haze: [3, 6] }, aspect, b);
      mixView(now, b, intro, now);
    }
    aim(camera, now, width, height);
    camera.updateMatrixWorld();
    shared.uHaze.value.set(now.near, now.far);

    /* Matahari mengikuti titik pandang supaya bayangannya tajam di tempat yang dilihat. */
    const reach = clamp(now.dist * TANREACH * Math.max(0.9, aspect), 10, 40);
    sun.color.copy(light.sun);
    sun.target.position.copy(now.at);
    sun.position.copy(now.at).addScaledVector(light.direction, 95);
    const box = sun.shadow.camera;
    box.left = box.bottom = -reach;
    box.right = box.top = reach;
    box.near = 20;
    box.far = 190;
    box.updateProjectionMatrix();

    /* Pesawat */
    let parked = 0;
    if (flying) {
      // Dihitung ulang tiap bingkai, karena kameranya ikut bergerak bersama pesawat
      flight.point(lead ? ground(lead.x, lead.y, 9, v) : null);
      const info = flight.update(time, dt);
      plane.update(time, dt, flight.at, 0, 0, null, 9);
      let over: number | null = null;
      for (const p of plots) if (!p.empty && Math.abs(p.x - plane.position.x) < 5 && Math.abs(p.z - plane.position.z) < 5) over = +p.id.slice(1);
      setup.onFlight({ ...info, over });
      if (info.finished) for (let n = 0; n < 5; n++) setTimeout(() => sparks.burst(v.copy(plane.position).add(goalA.set((Math.random() - 0.5) * 10, 2, (Math.random() - 0.5) * 8)).clone(), [MAGENTA, "#ffd27a", "#8fbecd"], 60, 8, { size: 0.24, life: 1.8, gravity: 3 }), n * 260);
    } else {
      planeGoal(ka, goalA);
      planeGoal(kb, goalB);
      target.lerpVectors(goalA, goalB, e);
      if (ka.startsWith("stop:") && kb.startsWith("stop:")) target.y += Math.sin(e * Math.PI) * 3;
      parked = smoothstep(weight("contact"), 0.86, 1) * (plane.position.distanceTo(target) < 1.2 ? 1 : 0);
      plane.update(time, dt, target, parked, -1.22, key === "hero" || key === "me" || key === "contact" ? camera.position : now.at, still ? 30 : 2.6 + parked * 2);
    }

    /* Penghuni, benda bergerak, efek */
    people.update(time, dt, plane.position, null);
    const calm = key === "hero" || key === "me" || key === "about" || flying ? 0.24 : 0.02;
    actors.tick(time, dt, (id) => (id === "o14" ? weight("contact") : Math.max(calm, weight(`stop:${id.slice(1)}`))), light.lamp);
    rings.update(time);
    sparks.update(dt, height * ratio * 2.4);
    flash.update(dt);

    const along13 = stops.length - 1;
    const first = slots.findIndex((s) => s.key.startsWith("stop:"));
    routeMaterial.uniforms.uTo.value = clamp((u - first) / along13, 0, 1);
    routeMaterial.uniforms.uAlpha.value = (first < 0 ? 0 : smoothstep(u, first - 0.2, first + 0.6) * (1 - smoothstep(u, first + stops.length + 1.4, first + stops.length + 2.2))) * (1 - flyMix) * Math.max(0.8 * Math.sin(e * Math.PI) ** 2, up * 0.9, weight("reveal"), weight("index") * 0.8);
    route.visible = routeMaterial.uniforms.uAlpha.value > 0.01;

    const mine = weight("me") * (1 - up) * (1 - flyMix) * (1 - intro);
    if (mine > 0.001 || intro < 0.02) boards.fetchAll();
    boards.update(dt, mine, light.lamp);
    // Sapaan pertama: ia sedang menoleh ke samping, lalu papannya berputar dan ia melihat ke pengunjung
    if (greetAt === 0 && key === "me" && boards.standing) greetAt = time + 1.5;
    if (greetAt > 0 && time > greetAt) { greetAt = -1; if (!still) turnBoard(); speak(PILOT, setup.me.pilot[0]); talkTurn = 1; talkAt = time + 5; }

    const w = weight("deck") * (1 - up) * (1 - flyMix) * (1 - intro);
    deck.update(time, dt, camera, w, aspect, !narrow, narrow ? cardRoom : [0.45, 0.17, 0.93, 0.8], now.sx, now.sy, pointer.inside ? pointer.sx : Math.sin(time * 0.6) * 0.5, pointer.inside ? pointer.sy : Math.cos(time * 0.5) * 0.4);
    // Gambar proyek diunduh setelah pembukaan selesai, jadi kartunya sudah siap saat bagiannya dibuka
    if (w > 0.001 || time > 5.5 || (slots.findIndex((s) => s.key === "deck") - u < 1 && intro < 0.05)) deck.fetchAll();
    model.line.opacity = (narrow ? 0.13 : 0.19) * (1 - weight("about") * 0.55);
    chat();
  }
  const TANREACH = 0.24;

  /** Kalau perangkat kewalahan, ketajaman diturunkan supaya gerakannya tetap halus. */
  function adapt(ms: number) {
    if (ms > 250 || intro > 0) return;
    slow = clamp(slow + (ms > 24 ? 1 : -0.6), 0, 70);
    if (slow < 70) return;
    slow = 0;
    if (quality > 0.55) quality -= 0.15;
    else if (sun.castShadow && ms > 40) { sun.castShadow = false; }
  }
  function render() {
    // Di HP bayangan cukup diperbarui selang-seling
    const every = small ? (now.dist > 120 ? 3 : 2) : 1;
    renderer.shadowMap.needsUpdate = frameCount++ % every === 0 || tiles.busy();
    renderer.render(scene, camera);
  }
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    clock.update();
    if (document.hidden || !attached()) return;
    const dt = clock.getDelta();
    adapt(dt * 1000);
    step(Math.min(dt, 0.1));
    render();
  }

  /* ---------- Masukan ---------- */

  const ray = new Raycaster();
  const point = new Vector2();
  /** Petak di bawah titik layar, dan letak kenanya. */
  function pick(x: number, y: number) {
    point.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(point, camera);
    let best: { id: string; at: Vector3; d: number } | null = null;
    for (const p of plots) {
      const top = p.tile.position.y + 0.5;
      const tall = p.empty || now.el > 70 ? 1.2 : 4.4;
      // Kotak tegak lurus sumbu, jadi cukup uji tiga pasang bidang
      let near = 0;
      let far = 1e9;
      for (const [o, d, lo, hi] of [[ray.ray.origin.x, ray.ray.direction.x, p.x - 5, p.x + 5], [ray.ray.origin.y, ray.ray.direction.y, top - 1, top + tall], [ray.ray.origin.z, ray.ray.direction.z, p.z - 5, p.z + 5]]) {
        const k = 1 / (d || 1e-9);
        near = Math.max(near, Math.min((lo - o) * k, (hi - o) * k));
        far = Math.min(far, Math.max((lo - o) * k, (hi - o) * k));
      }
      if (near < far && (!best || near < best.d)) best = { id: p.id, d: near, at: ray.ray.at(near, new Vector3()) };
    }
    return best;
  }
  /** Mengenali apa yang ada di bawah mouse. */
  function feel() {
    if (!pointer.moved) return;
    pointer.moved = false;
    const ready = pointer.inside && pointer.free && !press && intro < 0.05 && flyMix < 0.05 && up < 0.05;
    const [x, y] = [((pointer.x + 1) / 2) * innerWidth, ((pointer.y + 1) / 2) * innerHeight];
    const card = ready && key === "deck" && deck.hit(x / width, y / height);
    under = ready && key !== "deck" && key !== "about" ? (pick(x, y)?.id ?? null) : null;
    const board = ready && key === "me" && boards.hit(ray);
    if (board) under = null;
    const want = card || under || board ? "pointer" : "";
    if (want !== cursor) document.body.style.cursor = cursor = want;
  }
  function ground(x: number, y: number, h: number, out: Vector3) {
    point.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(point, camera);
    const k = (h - ray.ray.origin.y) / ray.ray.direction.y;
    return k > 0 ? ray.ray.at(k, out) : null;
  }
  function tap(x: number, y: number) {
    if (key === "deck" && deck.hit(x / width, y / height)) { deck.spin(); setup.onOpenCard(deck.index); return; }
    const hit = pick(x, y);
    const board = key === "me" && boards.hit(ray);
    if (board === "photo") { greetAt = -1; turnBoard(); return; }
    if (board === "film") { setup.onFilm(boards.toggle()); return; }
    if (!hit) return;
    const n = hit.id.startsWith("p") ? +hit.id.slice(1) : 0;
    if (key === "reveal" || key === "index") {
      tiles.flipOne(hit.id, 0);
      setTimeout(() => flipped && tiles.flipOne(hit.id, 1), 2600);
      if (n) setup.onPick(n);
      return;
    }
    rings.burst(hit.at.clone().setY(hit.at.y + 0.05), 2.6, 0.9);
    const stop = stops.find((s) => key === `stop:${s.n}`);
    if (stop) { poke(stop.n); return; }
    tiles.wave(hit.at.x, hit.at.z, 1);
    if (n) actors.poke(hit.id, time);
    else people.jump(hit.id);
    const ids = people.ofPlot(hit.id);
    if (ids.length) speak(ids[Math.floor(Math.random() * ids.length)], n ? (stops.find((s) => s.n === n)?.chatter[0] ?? CROWD[1]) : CROWD[talkTurn++ % CROWD.length], 2.6);
  }
  function turnBoard() {
    boards.turn();
    setup.onSide(boards.side);
  }
  function poke(n: number) {
    tiles.wave(model.plots.get(tileOf(n))!.x, model.plots.get(tileOf(n))!.z, 0.35);
    actors.poke(tileOf(n), time);
    setup.onSecret(n);
  }

  const free = (e: Event) => !(e.target as Element | null)?.closest?.("a, button, input, dialog, summary, label, [data-solid]");
  let press: { x: number; y: number; at: number; id: number; mode: "" | "deck" | "orbit" | "scroll" } | null = null;
  let orbiting = false;
  const passive = { passive: true } as const;
  addEventListener("pointerdown", (e) => {
    if (flying && free(e)) lead = { x: e.clientX, y: e.clientY };
    if (!free(e) || !e.isPrimary || e.button) return;
    press = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId, mode: "" };
  }, passive);
  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
    pointer.inside = e.pointerType === "mouse";
    pointer.free = pointer.inside && free(e);
    pointer.moved = pointer.inside;
    if (flying && (e.pointerType === "mouse" || press)) lead = { x: e.clientX, y: e.clientY };
    if (!press || flying || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x;
    const dy = e.clientY - press.y;
    if (!press.mode && Math.hypot(dx, dy) > 7) {
      press.mode = Math.abs(dx) < Math.abs(dy) && e.pointerType !== "mouse" ? "scroll" : key === "deck" ? "deck" : "orbit";
      // Teks tidak ikut terpilih saat papan atau kartunya diseret
      if (press.mode !== "scroll" && e.pointerType === "mouse") { document.documentElement.setAttribute("data-dragging", ""); getSelection()?.removeAllRanges(); }
      if (press.mode === "deck") deck.grab();
      orbiting = press.mode === "orbit";
    }
    if (press.mode === "deck") { deck.drag((dx / width) * (narrow ? 1.7 : 2.6)); press.x = e.clientX; const n = deck.index; setup.onCard(n); }
    if (press.mode === "orbit") { orbit.want = clamp(orbit.want - (dx / width) * (narrow ? 90 : 130), -75, 75); press.x = e.clientX; press.y = e.clientY; }
  }, passive);
  const lift = (e: PointerEvent) => {
    // Jari yang diangkat berarti lurus saja
    if (e.pointerType !== "mouse") lead = null;
    if (!press || e.pointerId !== press.id) return;
    if (press.mode === "deck") { deck.release(); setup.onCard(deck.index); }
    else if (!press.mode && e.type === "pointerup" && !flying && performance.now() - press.at < 500) tap(e.clientX, e.clientY);
    press = null;
    orbiting = false;
    pointer.moved = pointer.inside;
    document.documentElement.removeAttribute("data-dragging");
  };
  addEventListener("pointerup", lift, passive);
  addEventListener("pointercancel", lift, passive);
  document.addEventListener("pointerleave", () => { pointer.x = pointer.y = 0; pointer.inside = false; pointer.moved = true; });

  const held = new Set<string>();
  const steer = () => { flight.keys.x = +held.has("r") - +held.has("l"); flight.keys.y = +held.has("d") - +held.has("u"); };
  const arrows: Record<string, string> = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "u", w: "u", W: "u", ArrowDown: "d", s: "d", S: "d" };
  addEventListener("keydown", (e) => { const k = arrows[e.key]; if (!flying || !k) return; e.preventDefault(); held.add(k); steer(); });
  addEventListener("keyup", (e) => { const k = arrows[e.key]; if (k) { held.delete(k); steer(); } });
  addEventListener("blur", () => { held.clear(); steer(); });

  addEventListener("resize", () => { width = 0; });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; });
  canvas.addEventListener("webglcontextrestored", () => { running = true; loop(); });

  const api = {
    /** Bagian halaman, dari atas ke bawah. */
    watch(list: { key: string; el: HTMLElement }[]) { elements = list; measure(); },
    measure,
    start(from: DOMRect | null) {
      loader = from;
      hour = visitorHour();
      width = 0;
      if (!still && scrollY < innerHeight * 0.4) { tiles.set(1); tiles.scramble(); dealAt = 0.75; }
      else intro = 0;
      scroll = scrollY;
      resize();
      planeGoal("hero", target);
      plane.settle(target);
      setup.onFilm(boards.paused);
      if (!running) { running = true; clock.update(); loop(); }
    },
    stop() { running = false; },
    resume() { if (!running) { running = true; clock.update(); loop(); } },
    setHour(h: number | null) { manual = h; },
    above(on: boolean) { wantUp = on ? 1 : 0; },
    hover(n: number | null) { hover = n; },
    poke,
    /** Memutar papan foto ke sisi berikutnya, dan menghentikan atau menjalankan videonya. */
    turn() { greetAt = -1; turnBoard(); },
    film() { setup.onFilm(boards.toggle()); },
    card(i: number) { deck.go(i); setup.onCard(deck.index); },
    wave() { tiles.wave(now.at.x, now.at.z, 1.4); },
    flip() { tiles.flipAll(flipped ? 0 : 1); flipped = !flipped; },
    fireworks() { for (let i = 0; i < 9; i++) setTimeout(() => sparks.burst(new Vector3(now.at.x + (Math.random() - 0.5) * 18, now.at.y + 7 + Math.random() * 6, now.at.z - Math.random() * 8), [[MAGENTA, "#ffd6e5"], ["#ffd27a", "#fff3d1"], ["#9fdcf0", "#ffffff"]][i % 3], 60, 7, { size: 0.24, life: 1.9, gravity: 2.4 }), i * 230); },
    fly(on: boolean) {
      flying = on;
      lead = null;
      if (on) { flight.begin(plane.position, plane.yaw); wantUp = 0; }
      else flight.end();
    },
    /** Memotret papan apa adanya sekarang. Hasilnya kanvas tanpa latar, ditambah warna langitnya. */
    shoot(w: number, h: number) {
      const keep = { w: width, h: height, r: ratio };
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      shared.uSize.value.set(w, h);
      const view: View = { ...now, at: now.at.clone(), sx: 0, sy: 0.03 };
      if (key.startsWith("stop:")) { const p = poses[key]; solve({ ...p, box: [0.02, 0.05, 0.98, 0.95] }, w / h, view); }
      aim(camera, view, w, h);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      const copy = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const c = copy.getContext("2d")!;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `#${light.top.getHexString()}`);
      g.addColorStop(1, `#${light.low.getHexString()}`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.drawImage(canvas, 0, 0);
      renderer.setPixelRatio(keep.r);
      renderer.setSize(keep.w, keep.h, false);
      shared.uSize.value.set(keep.w * keep.r, keep.h * keep.r);
      // Mengubah ukuran mengosongkan kanvas, jadi digambar lagi supaya papannya tidak berkedip
      aim(camera, now, width, height);
      render();
      return copy;
    },
    /** Melompat ke keadaan akhir tanpa animasi. Berguna saat menguji. */
    settle(seconds = 0) {
      intro = dealAt = 0;
      leap.t = 1;
      scroll = scrollY;
      const s = Math.max(0, Math.round(seconds * 30));
      step(1 / 30);
      if (!flipped) tiles.set(0);
      tiles.settle();
      deck.settle();
      boards.settle(key === "me" ? 1 : 0);
      planeGoal(key, target);
      plane.settle(target, plane.yaw);
      up = wantUp;
      flyMix = flying ? 1 : 0;
      hour = manual ?? lerp(clockHours[Math.floor(u)], clockHours[Math.min(slots.length - 1, Math.floor(u) + 1)], u % 1);
      for (let i = 0; i <= s; i++) step(1 / 30);
      for (let i = 0; i < 3; i++) step(1 / 30);
      frameCount = 0;
      render();
    },
    /** Memajukan waktu sedikit demi sedikit lalu menggambar satu kali. Untuk menguji animasi. */
    tick(seconds: number) {
      for (let i = 0; i < Math.round(seconds * 60); i++) step(1 / 60);
      frameCount = 0;
      render();
    },
    info: () => ({ key, u, hour: light.hour, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality }),
  };
  return api;
}
export type World = Awaited<ReturnType<typeof createWorld>>;
