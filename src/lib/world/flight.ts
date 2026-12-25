import { Group, MathUtils, Mesh, MeshBasicMaterial, TorusGeometry, Vector3 } from "three";
import { MAGENTA, type Rings, type Sparks } from "./fx";
import type { Plot } from "./model";

const HEIGHT = 9;
const SPEED = 12.5;
const EDGE = 33;

/** Mode terbang: pesawat menuju penunjuk atau jari, dan mengumpulkan dua belas angka nol. */
export function makeFlight(empty: Plot[], rings: Rings, sparks: Sparks) {
  const group = new Group();
  group.visible = false;
  const geometry = new TorusGeometry(1.45, 0.17, 12, 44);
  const zeros = empty.map((p) => {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: MAGENTA, transparent: true }));
    mesh.scale.set(0.78, 1.08, 1);
    mesh.position.set(p.x, HEIGHT, p.z);
    group.add(mesh);
    return { p, mesh, taken: false, size: 1 };
  });
  const at = new Vector3(0, HEIGHT, 0);
  const goal = new Vector3();
  const keys = { x: 0, y: 0 };
  let heading = 0;
  let steer: Vector3 | null = null;
  let start = 0;
  let first = false;
  let over = false;

  return {
    group,
    at,
    get left() { return zeros.filter((z) => !z.taken).length; },
    begin(from: Vector3, yaw: number) {
      at.copy(from).setY(HEIGHT);
      heading = yaw;
      steer = null;
      first = over = false;
      zeros.forEach((z) => { z.taken = false; z.size = 0; z.mesh.visible = true; });
      group.visible = true;
    },
    end() { group.visible = false; },
    /** Titik di papan yang dituju, atau null untuk lurus saja. */
    point(p: Vector3 | null) { steer = p ? goal.copy(p) : null; },
    keys,
    update(t: number, dt: number) {
      const step = Math.min(dt, 0.04);
      let want = heading;
      if (keys.x || keys.y) want = Math.atan2(-keys.y, keys.x);
      else if (steer && Math.hypot(steer.x - at.x, steer.z - at.z) > 1.2) want = Math.atan2(-(steer.z - at.z), steer.x - at.x);
      if (Math.hypot(at.x, at.z) > EDGE) want = Math.atan2(at.z, -at.x);
      const off = Math.atan2(Math.sin(want - heading), Math.cos(want - heading));
      heading += MathUtils.clamp(off, -2.9 * step, 2.9 * step);
      at.x += Math.cos(heading) * SPEED * step;
      at.z -= Math.sin(heading) * SPEED * step;
      at.y = HEIGHT + Math.sin(t * 0.9) * 0.4;
      let taken = 0;
      for (const z of zeros) {
        z.mesh.rotation.y = t * 1.1 + z.p.x;
        z.size += ((z.taken ? 0 : 1) - z.size) * (1 - Math.exp(-step * 7));
        z.mesh.scale.set(0.78 * z.size, 1.08 * z.size, z.size);
        z.mesh.visible = z.size > 0.02;
        if (z.taken) { taken++; continue; }
        if (Math.hypot(z.mesh.position.x - at.x, z.mesh.position.z - at.z) < 2.3) {
          z.taken = true;
          taken++;
          if (!first) { first = true; start = t; }
          rings.burst(z.mesh.position, 4, 0.9);
          sparks.burst(z.mesh.position, [MAGENTA, "#f6f3ea", "#cfa659"], 26, 6, { size: 0.2, life: 0.9 });
        }
      }
      const finished = taken === zeros.length && !over;
      if (finished) over = true;
      return { taken, total: zeros.length, seconds: first ? t - start : 0, finished, heading };
    },
  };
}
export type Flight = ReturnType<typeof makeFlight>;
