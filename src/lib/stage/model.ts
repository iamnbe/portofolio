import * as THREE from "three";
import { buildCharacter } from "./character";
import * as tex from "./textures";

export type Filter = { group: THREE.Group; set: (visible: number) => void };
/** Layar belakang kamera. `show(1.5)` berarti setengah jalan dari gambar kedua ke gambar ketiga. */
export type Screen = { show: (position: number) => void; corners: THREE.Vector3[] };
export type CameraModel = {
  scene: THREE.Scene;
  /** Karakter di halaman pembuka. `leave` 0 sampai 1 mengikuti perpindahan ke bagian kedua. */
  act: (time: number, leave: number, lookX: number, lookY: number) => void;
  ring: THREE.Group;
  shutter: THREE.Mesh;
  filters: Filter[];
  screen: Screen;
};

export const SCREEN_ASPECT = 2.08 / 1.18;

const TAU = Math.PI * 2;

/* ---------- Bentuk dasar ---------- */

/** Balok bersudut bulat, menghadap sumbu z. */
function slab(w: number, h: number, depth: number, radius: number, bevel = 0.04) {
  const x = w / 2 - bevel;
  const y = h / 2 - bevel;
  const r = Math.min(radius, y);
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  const inner = depth - 2 * bevel;
  return new THREE.ExtrudeGeometry(s, { depth: inner, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -inner / 2);
}

/** Balok yang membulat jika dilihat dari atas, seperti badan kamera. */
const body = (w: number, h: number, depth: number, radius: number, bevel?: number) => slab(w, depth, h, radius, bevel).rotateX(-Math.PI / 2);

const cylinder = (top: number, bottom: number, h: number, segments = 64, open = false) => new THREE.CylinderGeometry(top, bottom, h, segments, 1, open);

/* ---------- Bahan ---------- */

const metal = (color: number, metalness: number, roughness: number, more?: THREE.MeshStandardMaterialParameters) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...more });

const clearGlass = (color: number, opacity: number, more?: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.08, transparent: true, opacity, clearcoat: 1, envMapIntensity: 1.05, depthWrite: false, ...more });

/** Studio sederhana berisi panel lampu. Hanya terlihat sebagai pantulan. */
function studioLight(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0.34, 0.33, 0.34);
  const softbox = (w: number, h: number, x: number, y: number, z: number, power: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  softbox(9, 5, 0, 9, 2, 9);
  softbox(3, 9, -9, 2, 5, 6);
  softbox(2, 9, 9, 1, 4, 3.5);
  softbox(8, 2.5, 0, 4, -9, 4);
  softbox(7, 0.7, 2, 3, 9, 5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(studio, 0.03);
  pmrem.dispose();
  return texture;
}

/* ---------- Kamera ---------- */

export function buildCamera(renderer: THREE.WebGLRenderer, font: string, screens: THREE.Texture[]): CameraModel {
  const scene = new THREE.Scene();
  scene.environment = studioLight(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 6, 5);
  scene.add(key);

  const camera = new THREE.Group();
  scene.add(camera);

  const silver = metal(0xd0d4d7, 0.92, 0.34);
  const black = metal(0x131214, 0.5, 0.38);
  const dark = metal(0x050506, 0.2, 0.6);

  const add = <M extends THREE.Material>(geometry: THREE.BufferGeometry, material: M, x = 0, y = 0, z = 0, parent: THREE.Object3D = camera) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  /** Kaca digambar dua kali, sisi belakang dulu, supaya isi di dalamnya tetap terlihat. */
  const addShell = (geometry: THREE.BufferGeometry, color: number, opacity: number) => {
    add(geometry, clearGlass(color, opacity * 0.8, { side: THREE.BackSide })).renderOrder = 1;
    add(geometry, clearGlass(color, opacity)).renderOrder = 4;
  };

  /* Badan tembus pandang */
  addShell(body(3.9, 1.36, 1.02, 0.42).translate(0, -0.12, 0), 0x7c868b, 0.34);
  add(body(3.92, 0.42, 1.04, 0.42, 0.06), silver, 0, 0.72);
  add(body(3.92, 0.2, 1.04, 0.42, 0.05), silver, 0, -0.87);

  /* Isi badan: rol film di depan, papan sirkuit di belakang */
  add(cylinder(0.27, 0.27, 0.98), metal(0x5b6165, 0.3, 0.45), -1.42, -0.14, 0.02);
  add(cylinder(0.29, 0.29, 0.06), black, -1.42, 0.36, 0.02);
  add(cylinder(0.29, 0.29, 0.06), black, -1.42, -0.64, 0.02);
  add(cylinder(0.09, 0.09, 0.16), black, -1.42, 0.44, 0.02);
  add(cylinder(0.16, 0.16, 1), metal(0x70767a, 0.4, 0.4), 1.42, -0.14, 0.05);
  add(cylinder(0.27, 0.27, 0.05), black, 1.42, 0.36, 0.05);
  add(cylinder(0.27, 0.27, 0.05), black, 1.42, -0.64, 0.05);
  add(new THREE.PlaneGeometry(2.6, 0.84), new THREE.MeshStandardMaterial({ map: tex.filmStrip(), transparent: true, side: THREE.DoubleSide, roughness: 0.3, depthWrite: false }), 0, -0.14, 0.26).renderOrder = 2;
  add(new THREE.BoxGeometry(2.5, 1.06, 0.04), new THREE.MeshStandardMaterial({ map: tex.circuitBoard(), roughness: 0.5, metalness: 0.2 }), 0.1, -0.14, -0.2);
  for (const [x, y, w, h] of [[1.05, 0.12, 0.3, 0.3], [1.02, -0.38, 0.22, 0.16], [-0.95, -0.42, 0.26, 0.2]]) {
    add(new THREE.BoxGeometry(w, h, 0.07), dark, x, y, -0.15);
    add(new THREE.BoxGeometry(w, h, 0.07), dark, x, y, -0.26);
  }

  /* Prisma, dudukan flash, dan jendela bidik */
  const prism = new THREE.Shape();
  prism.moveTo(-0.68, 0);
  prism.lineTo(-0.4, 0.42);
  prism.quadraticCurveTo(-0.36, 0.47, -0.28, 0.47);
  prism.lineTo(0.28, 0.47);
  prism.quadraticCurveTo(0.36, 0.47, 0.4, 0.42);
  prism.lineTo(0.68, 0);
  addShell(new THREE.ExtrudeGeometry(prism, { depth: 0.8, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 4 }).translate(0, 0.93, -0.4), 0x8c9499, 0.42);
  add(new THREE.CylinderGeometry(0.05, 0.42, 0.32, 4, 1).rotateY(Math.PI / 4), clearGlass(0xd4d6d8, 0.5), 0, 1.1, 0).renderOrder = 2;
  add(new THREE.BoxGeometry(0.4, 0.04, 0.4), black, 0, 1.42, -0.05);
  add(new THREE.BoxGeometry(0.05, 0.06, 0.4), silver, -0.18, 1.46, -0.05);
  add(new THREE.BoxGeometry(0.05, 0.06, 0.4), silver, 0.18, 1.46, -0.05);
  add(slab(0.62, 0.36, 0.14, 0.08), black, 0, 1.08, -0.5);
  add(slab(0.44, 0.22, 0.05, 0.05, 0.02), metal(0x1f2224, 0.4, 0.08), 0, 1.08, -0.58);

  /* Kenop dan tombol rana */
  const knob = (x: number, z: number, radius: number, height: number) => {
    add(cylinder(radius, radius, height), black, x, 0.93 + height / 2, z);
    const count = 46;
    const ridges = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, height * 0.8, 0.03), silver, count);
    const place = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      place.position.set(x + Math.cos(a) * radius, 0.93 + height / 2, z + Math.sin(a) * radius);
      place.rotation.y = -a + Math.PI / 2;
      place.updateMatrix();
      ridges.setMatrixAt(i, place.matrix);
    }
    camera.add(ridges);
    add(cylinder(radius * 0.93, radius * 0.97, 0.03), silver, x, 0.94 + height, z);
  };
  knob(-1.32, 0, 0.33, 0.2);
  knob(0.98, -0.12, 0.26, 0.18);
  add(new THREE.CircleGeometry(0.29, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex.shutterDial(), metalness: 0.6, roughness: 0.4 }), -1.32, 1.161, 0);
  add(cylinder(0.24, 0.27, 0.07), black, 1.5, 0.965, 0.1);
  const shutter = add(cylinder(0.165, 0.175, 0.13), metal(0x4d7488, 0.35, 0.35), 1.5, 1.04, 0.1);

  /* Lensa, sepanjang sumbu z */
  const lens = new THREE.Group();
  lens.position.set(0, -0.02, 0.5);
  camera.add(lens);
  const ring = new THREE.Group();
  lens.add(ring);
  /** Tabung lensa. Bagian depan dibiarkan terbuka supaya kacanya terlihat. */
  const tube = (front: number, back: number, z: number, length: number, material: THREE.Material, parent: THREE.Object3D = lens) =>
    add(cylinder(front, back, length, 96, z > 0.55).rotateX(-Math.PI / 2), material, 0, 0, z + length / 2, parent);

  tube(0.98, 0.98, 0, 0.1, silver);
  tube(0.86, 0.9, 0.1, 0.16, black);
  tube(0.95, 0.95, 0.26, 0.32, new THREE.MeshStandardMaterial({ map: tex.yearRing(font), metalness: 0.2, roughness: 0.45 }), ring);
  tube(0.965, 0.965, 0.24, 0.03, silver, ring);
  tube(0.965, 0.965, 0.57, 0.03, silver, ring);
  add(new THREE.BoxGeometry(0.035, 0.02, 0.12), new THREE.MeshBasicMaterial({ color: 0xb8d0dc }), 0, 0.905, 0.18, lens);
  tube(0.93, 0.93, 0.6, 0.36, black);
  tube(0.9, 0.93, 0.96, 0.12, black);
  tube(0.92, 0.92, 1.08, 0.05, silver);

  const grips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.05, 0.32), black, 84);
  const place = new THREE.Object3D();
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * TAU;
    place.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.78);
    place.rotation.z = a + Math.PI / 2;
    place.updateMatrix();
    grips.setMatrixAt(i, place.matrix);
  }
  lens.add(grips);

  add(new THREE.CylinderGeometry(0.84, 0.6, 0.3, 96, 1, true).rotateX(Math.PI / 2), metal(0x0b0a0c, 0.3, 0.5, { side: THREE.DoubleSide }), 0, 0, 0.99, lens);
  add(new THREE.RingGeometry(0.83, 0.92, 96), silver, 0, 0, 1.135, lens);
  add(new THREE.RingGeometry(0.61, 0.83, 96), new THREE.MeshStandardMaterial({ map: tex.nameRing(font), roughness: 0.5, metalness: 0.2 }), 0, 0, 1.06, lens);
  add(new THREE.CircleGeometry(0.62, 64), new THREE.MeshBasicMaterial({ map: tex.aperture() }), 0, 0, 0.8, lens);
  add(
    new THREE.SphereGeometry(1.1, 64, 32, 0, TAU, 0, 0.6).rotateX(Math.PI / 2).translate(0, 0, -1.1 * Math.cos(0.6)),
    clearGlass(0x66808f, 0.34, { roughness: 0.03, envMapIntensity: 2.2, depthWrite: true }),
    0, 0, 0.9, lens,
  );

  /* Sisi belakang: layar dan tombol */
  add(slab(2.34, 1.36, 0.08, 0.08, 0.03), black, -0.42, -0.13, -0.54);
  const screen = buildScreen(camera, screens);
  const button = (x: number, y: number, r: number, material: THREE.Material, z = -0.54) => add(cylinder(r, r, 0.06, 48).rotateX(Math.PI / 2), material, x, y, z);
  button(1.3, 0.02, 0.3, silver);
  button(1.3, 0.02, 0.13, black, -0.58);
  button(1.12, -0.52, 0.09, silver);
  button(1.46, -0.52, 0.09, silver);

  const shadow = add(new THREE.PlaneGeometry(8, 4.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex.softShadow(), transparent: true, depthWrite: false }), 0, -1.02, 0.3, scene);

  const character = buildCharacter();
  scene.add(character.group);
  camera.add(character.flash);
  const act: CameraModel["act"] = (time, leave, lookX, lookY) => {
    const { press, bob, gulp } = character.update(time, leave, lookX, lookY);
    shutter.position.y = 1.04 - press * 0.06;
    character.group.position.y += bob;
    // Kamera ikut bernapas bersama pemegangnya, lalu membal sekali setelah menelannya.
    camera.position.y = bob;
    camera.scale.set(1 + gulp * 0.1, 1 - gulp * 0.08, 1 + gulp * 0.1);
    shadow.material.opacity = Math.max(0, leave * 2 - 1);
  };

  return { scene, act, ring, shutter, screen, filters: [0x9a9ea1, 0x5f8a7c, 0x54788f].map((color, i) => buildFilter(scene, color, i)) };
}

/** Filter lensa: bingkai, kaca, dan lapisan yang mewarnai apa pun di belakangnya. */
function buildFilter(scene: THREE.Scene, color: number, index: number): Filter {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 16, 80), metal(0x24282c, 0.8, 0.35, { transparent: true }));
  const disc = new THREE.CircleGeometry(0.85, 64);
  const pane = new THREE.Mesh(disc, clearGlass(color, 0.2, { side: THREE.DoubleSide, envMapIntensity: 0.6 }));
  const tint = new THREE.Mesh(
    disc,
    new THREE.MeshBasicMaterial({
      color, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    }),
  );
  frame.renderOrder = 5;
  tint.renderOrder = 6 + index * 2;
  pane.renderOrder = 7 + index * 2;
  group.add(frame, pane, tint);
  scene.add(group);

  const white = new THREE.Color(1, 1, 1);
  const soft = new THREE.Color(color).lerp(white, 0.35);
  return {
    group,
    set(visible) {
      group.visible = visible > 0.02;
      frame.material.opacity = visible;
      pane.material.opacity = visible * 0.24;
      tint.material.color.copy(white).lerp(soft, visible);
    },
  };
}

function buildScreen(camera: THREE.Group, pictures: THREE.Texture[]): Screen {
  const geometry = new THREE.PlaneGeometry(1.18 * SCREEN_ASPECT, 1.18).rotateY(Math.PI);
  const brightness = new THREE.Color(1.5, 1.5, 1.5);
  const base = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: brightness, map: pictures[0] }));
  const over = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: brightness, map: pictures[0], transparent: true, depthWrite: false }));
  base.position.set(-0.42, -0.13, -0.586);
  over.position.set(-0.42, -0.13, -0.589);
  over.renderOrder = 3;
  camera.add(base, over);
  const x = (1.18 * SCREEN_ASPECT) / 2;
  return {
    show(position) {
      const at = Math.max(0, Math.min(pictures.length - 1, position));
      const i = Math.floor(at);
      const t = at - i;
      base.material.map = pictures[i];
      over.material.map = pictures[Math.min(i + 1, pictures.length - 1)];
      over.material.opacity = t * t * (3 - 2 * t);
      over.visible = t > 0;
    },
    corners: [[-x, -0.59], [x, -0.59], [-x, 0.59], [x, 0.59]].map(([cx, cy]) => new THREE.Vector3(cx - 0.42, cy - 0.13, -0.589)),
  };
}
