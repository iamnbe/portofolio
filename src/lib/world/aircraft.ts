import { BufferAttribute, BufferGeometry, CircleGeometry, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, type Object3D, Quaternion, Vector3 } from "three";
import type { Model } from "./model";
import { paint } from "./shading";

const LINKS = 9;
const LINK = 0.24;
const UP = new Vector3(0, 1, 0);

/** Pesawat survei dengan pilotnya. Arah, kemiringan, dan syalnya mengikuti gerakannya sendiri. */
export function makeAircraft(source: Model["plane"], scale = 0.62) {
  const root = new Group();
  const body = source.root;
  root.add(body);
  root.scale.setScalar(scale);
  const { prop, head } = source.nodes as { prop: Object3D; head: Object3D };

  const blur = new Mesh(new CircleGeometry(1.36, 40).rotateY(Math.PI / 2), new MeshBasicMaterial({ color: "#7a6248", transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }));
  blur.position.copy(prop.position);
  blur.position.x += 0.12;
  body.add(blur);

  // Syal
  const ribbon = new BufferGeometry();
  const points = new Float32Array(LINKS * 2 * 3);
  const colors = new Float32Array(LINKS * 2 * 4);
  for (let i = 0; i < LINKS * 2; i++) colors.set([0xc0 / 255, 0x2a / 255, 0x69 / 255, 0], i * 4);
  ribbon.setAttribute("position", new BufferAttribute(points, 3));
  ribbon.setAttribute("normal", new BufferAttribute(new Float32Array(LINKS * 2 * 3).fill(0.577), 3));
  ribbon.setAttribute("color", new BufferAttribute(colors, 4));
  ribbon.setIndex(Array.from({ length: LINKS - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const scarf = new Mesh(ribbon, paint({ baked: false, glow: false, side: DoubleSide }));
  scarf.frustumCulled = false;
  scarf.castShadow = true;
  const chain = Array.from({ length: LINKS }, () => ({ at: new Vector3(), was: new Vector3() }));

  const position = new Vector3(0, 12, 0);
  const speed = new Vector3();
  const want = new Vector3();
  const before = new Vector3();
  const forward = new Vector3(1, 0, 0);
  const anchor = new Vector3();
  const side = new Vector3();
  const v = new Vector3();
  const q = new Quaternion();
  const look = new Quaternion();
  let yaw = 0;
  let bank = 0;
  let pitch = 0;
  let spin = 1;
  let started = false;

  return {
    root,
    scarf,
    position,
    get yaw() { return yaw; },
    /** Sedikit di atas kepala pilot, untuk balon ucapannya. */
    headAt: (out: Vector3) => head.getWorldPosition(out).setY(out.y + 1.5 * scale),
    /**
     * `parked` 0 terbang, 1 diam di tanah. `turn` arah saat parkir.
     * `stiff` seberapa cepat pesawat mengejar titik tujuannya.
     */
    update(t: number, dt: number, target: Vector3, parked: number, turn: number, lookAt: Vector3 | null, stiff = 3.4) {
      const step = Math.min(dt, 0.033);
      if (!started) { position.copy(target); chain.forEach((c) => { c.at.copy(target); c.was.copy(target); }); started = true; }
      before.copy(position);
      want.copy(target).sub(position).multiplyScalar(stiff * stiff);
      speed.addScaledVector(want, step).addScaledVector(speed, -Math.min(1, 2 * stiff * step));
      position.addScaledVector(speed, step);

      const flat = Math.hypot(speed.x, speed.z);
      let turning = 0;
      if (flat > 0.35) {
        const aim = Math.atan2(-speed.z, speed.x);
        turning = Math.atan2(Math.sin(aim - yaw), Math.cos(aim - yaw)) * (1 - Math.exp(-step * 5));
        yaw += turning * (1 - parked);
      }
      if (parked > 0) { const off = Math.atan2(Math.sin(turn - yaw), Math.cos(turn - yaw)); yaw += off * parked * (1 - Math.exp(-step * 4)); }
      const fly = 1 - parked;
      bank += (MathUtils.clamp((turning / Math.max(step, 1e-3)) * -0.5, -0.85, 0.85) * fly - bank) * (1 - Math.exp(-step * 4));
      pitch += (MathUtils.clamp(speed.y / Math.max(flat, 4), -0.6, 0.6) * fly + parked * 0.13 - pitch) * (1 - Math.exp(-step * 5));

      root.position.copy(position);
      root.position.y += Math.sin(t * 1.7) * 0.12 * fly;
      root.rotation.set(0, 0, 0);
      root.quaternion.setFromAxisAngle(UP, yaw);
      q.setFromAxisAngle(v.set(0, 0, 1), pitch);
      root.quaternion.multiply(q);
      q.setFromAxisAngle(v.set(1, 0, 0), bank + Math.sin(t * 1.1) * 0.03 * fly);
      root.quaternion.multiply(q);
      root.updateMatrixWorld();

      spin += ((parked > 0.9 ? 0.05 : 1) - spin) * (1 - Math.exp(-step * 1.4));
      prop.rotation.x += step * 34 * spin;
      blur.material.opacity = 0.2 * spin;

      // Kepala pilot menoleh ke `lookAt`
      let a = 0;
      let b = 0;
      if (lookAt) {
        v.copy(lookAt);
        head.parent!.worldToLocal(v).sub(head.position);
        a = MathUtils.clamp(Math.atan2(-v.z, v.x), -1.35, 1.35);
        b = MathUtils.clamp(Math.atan2(v.y - 0.4, Math.hypot(v.x, v.z)), -0.45, 0.4);
      }
      look.setFromAxisAngle(UP, a);
      q.setFromAxisAngle(v.set(0, 0, 1), b);
      look.multiply(q);
      head.quaternion.slerp(look, 1 - Math.exp(-step * 5));

      // Rantai syal: ujung pertama menempel di leher, sisanya tertinggal angin
      const [mx, my, mz] = source.marks.scarf[0];
      anchor.set(mx, my, mz);
      body.localToWorld(anchor);
      forward.set(1, 0, 0).applyQuaternion(root.quaternion);
      const wind = 7 * fly + 0.6;
      chain[0].at.copy(anchor);
      for (let i = 1; i < LINKS; i++) {
        const c = chain[i];
        v.copy(c.at).sub(c.was).multiplyScalar(0.9);
        c.was.copy(c.at);
        c.at.add(v).addScaledVector(forward, -wind * step * step * 9);
        c.at.y += (-6 * parked - 1.2 + Math.sin(t * 9 + i * 0.9) * 5 * fly) * step * step * 4;
        c.at.z += Math.cos(t * 7 + i) * 3 * fly * step * step * 3;
        const d = v.copy(c.at).sub(chain[i - 1].at);
        const len = d.length() || 1e-3;
        c.at.copy(chain[i - 1].at).addScaledVector(d, (LINK * scale * 1.5) / len);
      }
      side.set(0, 0, 1).applyQuaternion(root.quaternion);
      chain.forEach((c, i) => {
        const w = 0.17 * scale * (0.75 + (i / LINKS) * 0.7);
        for (const [j, s] of [[0, 1], [1, -1]]) points.set([c.at.x + side.x * w * s, c.at.y + w * 0.35 * s, c.at.z + side.z * w * s], (i * 2 + j) * 3);
      });
      ribbon.attributes.position.needsUpdate = true;
    },
    settle(target: Vector3, turn = 0) {
      position.copy(target);
      speed.set(0, 0, 0);
      yaw = turn;
      chain.forEach((c) => { c.at.copy(target); c.was.copy(target); });
    },
    speed,
  };
}
export type Aircraft = ReturnType<typeof makeAircraft>;
