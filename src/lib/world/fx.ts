import { BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CustomBlending, DoubleSide, Group, Mesh, MeshBasicMaterial, NormalBlending, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Points, RingGeometry, ShaderMaterial, Sprite, SpriteMaterial, type Texture, Vector3 } from "three";
import { picture } from "./shading";

export const MAGENTA = "#c02a69";

/** Gambar kecil yang dibuat di kanvas. */
export function draw(w: number, h: number, fn: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  fn(canvas.getContext("2d")!, w, h);
  const t = new CanvasTexture(canvas);
  t.colorSpace = "srgb";
  t.anisotropy = 4;
  return t;
}
const glowTexture = () =>
  draw(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [s, a] of [[0, 1], [0.2, 0.55], [0.5, 0.14], [1, 0]]) g.addColorStop(s, `rgba(255,255,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

/** Lingkaran yang melebar lalu hilang: radius survei, sinyal radio, dan bekas ketukan. */
export function makeRings(count = 14) {
  const group = new Group();
  const geometry = new RingGeometry(0.965, 1, 72);
  const pool = Array.from({ length: count }, () => {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: MAGENTA, transparent: true, depthWrite: false, side: DoubleSide }));
    mesh.visible = false;
    mesh.renderOrder = 5;
    group.add(mesh);
    return { mesh, start: -99, life: 1, size: 1 };
  });
  let next = 0;
  let now = 0;
  return {
    group,
    burst(at: Vector3, size: number, life = 2.2, { delay = 0, upright = false, color = MAGENTA } = {}) {
      const r = pool[next++ % count];
      r.mesh.position.copy(at);
      r.mesh.rotation.set(upright ? 0 : -Math.PI / 2, 0, 0);
      (r.mesh.material as MeshBasicMaterial).color.set(color);
      Object.assign(r, { start: now + delay, life, size });
    },
    update(t: number) {
      now = t;
      for (const { mesh, start, life, size } of pool) {
        const l = (t - start) / life;
        mesh.visible = l > 0 && l < 1;
        if (!mesh.visible) continue;
        mesh.scale.setScalar(size * (1 - (1 - l) ** 3) + 0.01);
        (mesh.material as MeshBasicMaterial).opacity = (1 - l) ** 1.6 * 0.9;
      }
    },
  };
}
export type Rings = ReturnType<typeof makeRings>;

/** Titik-titik cahaya untuk kembang api, percikan, dan hujan. */
export function makeSparks(count = 700) {
  const position = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const size = new Float32Array(count);
  const speed = new Float32Array(count * 3);
  const span = new Float32Array(count).fill(1);
  const pull = new Float32Array(count);
  const drag = new Float32Array(count);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("color", new BufferAttribute(color, 3));
  geometry.setAttribute("life", new BufferAttribute(life, 1));
  geometry.setAttribute("size", new BufferAttribute(size, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: { uScale: { value: 600 } },
    vertexShader: "attribute vec3 color; attribute float life, size; uniform float uScale; varying vec3 vC; varying float vL; void main(){ vC = color; vL = life; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = life > 0.0 ? max(1.5, size * uScale / -p.z) : 0.0; }",
    fragmentShader: "varying vec3 vC; varying float vL; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0 || vL <= 0.0) discard; float a = smoothstep(1.0, 0.55, d) * min(1.0, vL * 2.2); gl_FragColor = vec4(vC, a); }",
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 6;
  let next = 0;
  let alive = 0;
  const c = new Color();
  function emit(at: Vector3, v: Vector3, tint: string, o: { size?: number; life?: number; gravity?: number; drag?: number } = {}) {
    const i = next++ % count;
    position.set([at.x, at.y, at.z], i * 3);
    speed.set([v.x, v.y, v.z], i * 3);
    // Titik langsung ditulis ke layar, jadi warnanya tetap sRGB.
    c.set(tint).convertLinearToSRGB();
    color.set([c.r, c.g, c.b], i * 3);
    size[i] = o.size ?? 0.16;
    span[i] = o.life ?? 1.4;
    life[i] = 1;
    pull[i] = o.gravity ?? 5;
    drag[i] = o.drag ?? 1.6;
    alive = 3;
  }
  const v = new Vector3();
  return {
    points,
    emit,
    /** Satu ledakan bulat. */
    burst(at: Vector3, tints: string[], n: number, power: number, o: Parameters<typeof emit>[3] = {}) {
      for (let i = 0; i < n; i++) {
        const u = Math.random() * 2 - 1;
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        emit(at, v.set(Math.cos(a) * r, u, Math.sin(a) * r).multiplyScalar(power * (0.75 + Math.random() * 0.4)), tints[i % tints.length], o);
      }
    },
    update(dt: number, scale: number) {
      material.uniforms.uScale.value = scale;
      if (alive <= 0) { points.visible = false; return; }
      points.visible = true;
      alive -= dt;
      const step = Math.min(dt, 0.05);
      for (let i = 0; i < count; i++) {
        if (life[i] <= 0) continue;
        life[i] -= step / span[i];
        if (life[i] > 0) alive = Math.max(alive, 0.2);
        const k = Math.exp(-drag[i] * step);
        speed[i * 3] *= k;
        speed[i * 3 + 1] = speed[i * 3 + 1] * k - pull[i] * step;
        speed[i * 3 + 2] *= k;
        for (let j = 0; j < 3; j++) position[i * 3 + j] += speed[i * 3 + j] * step;
      }
      for (const name of ["position", "color", "life", "size"]) geometry.attributes[name].needsUpdate = true;
    },
  };
}
export type Sparks = ReturnType<typeof makeSparks>;

/** Kepulan lembut untuk uap kopi. */
export function makeSteam(count = 9) {
  const group = new Group();
  const map = glowTexture();
  const puffs = Array.from({ length: count }, (_, i) => {
    const s = new Sprite(new SpriteMaterial({ map, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0 }));
    group.add(s);
    return { s, seed: i / count };
  });
  return {
    group,
    update(t: number, power: number) {
      group.visible = power > 0.01;
      if (!group.visible) return;
      for (const { s, seed } of puffs) {
        const l = (t * 0.16 + seed) % 1;
        const a = seed * 17;
        s.position.set(Math.sin(a + l * 4) * 0.5 * (0.4 + l) + Math.cos(a) * 0.4, l * 4.2, Math.cos(a * 1.3 + l * 3) * 0.4);
        s.scale.setScalar(0.9 + l * 2.3);
        s.material.opacity = Math.sin(l * Math.PI) ** 1.3 * 0.34 * power;
        s.material.rotation = a + l;
      }
    },
  };
}

/** Kerucut cahaya lampu panggung. */
export function makeBeams(at: [number, number, number][]) {
  const group = new Group();
  const geometry = new ConeGeometry(1.15, 7, 28, 1, true).translate(0, -3.5, 0);
  const tints = ["#ffd9ea", "#d8f3ff", "#fff0c9"];
  const beams = at.map((p, i) => {
    const material = new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      uniforms: { uTint: { value: new Color(tints[i % 3]).convertLinearToSRGB() }, uPower: { value: 0 } },
      vertexShader: "varying float vY; varying vec3 vN, vV; void main(){ vY = -position.y / 7.0; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
      fragmentShader: "uniform vec3 uTint; uniform float uPower; varying float vY; varying vec3 vN, vV; void main(){ float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.7); float a = edge * pow(1.0 - vY, 1.35) * uPower; gl_FragColor = vec4(uTint * a, a * 0.35); }",
    });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...p);
    mesh.renderOrder = 7;
    group.add(mesh);
    return { mesh, material };
  });
  return {
    group,
    update(t: number, power: number, wild: number) {
      group.visible = power > 0.01;
      if (!group.visible) return;
      beams.forEach(({ mesh, material }, i) => {
        const s = 1 + wild * 4;
        mesh.rotation.set(-0.42 + Math.sin(t * 0.8 * s + i * 1.4) * 0.34, 0, Math.sin(t * 0.6 * s + i * 2.1) * 0.5);
        material.uniforms.uPower.value = power * (0.8 + wild * 0.5 * (0.5 + 0.5 * Math.sin(t * 18 + i * 2)));
      });
    },
  };
}

/** Kilat kamera: satu gambar bulat yang menyala sekejap. */
export function makeFlash() {
  const sprite = new Sprite(new SpriteMaterial({ map: glowTexture(), color: "#ffffff", transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  sprite.renderOrder = 20;
  let power = 0;
  return {
    sprite,
    fire(at: Vector3) { sprite.position.copy(at); power = 1; },
    update(dt: number) {
      power = Math.max(0, power - dt * 2.6);
      sprite.visible = power > 0.01;
      sprite.material.opacity = power ** 1.5;
      sprite.scale.setScalar(3 + power * 9);
    },
  };
}

/** Lembar datar bergambar, misalnya layar monitor dan seni latte. */
export const sheet = (w: number, h: number, map: Texture | null) => {
  const mesh = new Mesh(new PlaneGeometry(w, h), picture(map));
  mesh.renderOrder = 3;
  return mesh;
};
