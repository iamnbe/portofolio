import { BufferAttribute, Color, Euler, InstancedMesh, LatheGeometry, Matrix4, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import type { Plot } from "./model";
import { paint } from "./shading";

const COLORS: Record<string, string> = {
  ivory: "#f6f1e4", white: "#ffffff", ink: "#2b3f3a", sage: "#a9bd9d", wood: "#d0a274", deep: "#4f8aa3", brass: "#d2a955", magenta: "#b8245f", rose: "#dd8ba4", sand: "#e3cfa6",
};
/** Setengah lebar jalur orang yang berjalan. */
const STROLL = 0.9;

type One = { plot: Plot; at: Vector3; turn: number; mood: string; phase: number; look: number; lean: number; hop: number };

/** Bidak orang yang jadi penghuni papan. Mereka menoleh kalau pesawat lewat. */
export function makePeople(plots: Plot[]) {
  const all: One[] = plots.flatMap((plot) => plot.people.map((o, i) => ({ plot, at: new Vector3(...o.p), turn: o.turn, mood: o.mood, phase: i * 1.73 + plot.x * 0.31 + plot.z * 0.17, look: 0, lean: 0, hop: 0 })));
  const white = (g: LatheGeometry | SphereGeometry) => {
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) c.set([1, 1, 1, 0], i * 4);
    g.setAttribute("color", new BufferAttribute(c, 4));
    return g;
  };
  const material = paint({ baked: false, glow: false });
  const body = new InstancedMesh(white(new LatheGeometry([[0.001, 0], [0.165, 0], [0.175, 0.04], [0.13, 0.3], [0.185, 0.52], [0.15, 0.61], [0.06, 0.66], [0.001, 0.66]].map(([x, y]) => new Vector2(x, y)), 12)), material, all.length);
  const head = new InstancedMesh(white(new SphereGeometry(0.148, 14, 10).translate(0, 0.79, 0)), material, all.length);
  const tint = new Color();
  plots.flatMap((p) => p.people).forEach((o, i) => {
    // Bahan membaca warna sebagai sRGB, jadi nilainya tidak boleh dikonversi.
    const n = parseInt((COLORS[o.color] ?? COLORS.ivory).slice(1), 16);
    tint.setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    body.setColorAt(i, tint);
    head.setColorAt(i, o.color === "ivory" || o.color === "white" ? tint : tint.setRGB(0.95, 0.88, 0.8));
  });
  for (const mesh of [body, head]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  }

  const world = new Vector3();
  const place = new Vector3();
  const turn = new Quaternion();
  const euler = new Euler(0, 0, 0, "YXZ");
  const size = new Vector3();
  const local = new Matrix4();
  const full = new Matrix4();

  /** `beat` menambah lompatan penonton konser, `plane` posisi pesawat. */
  function update(t: number, dt: number, plane: Vector3, active: string | null) {
    const ease = 1 - Math.exp(-dt * 7);
    all.forEach((one, i) => {
      const { plot, at, mood, phase } = one;
      place.copy(at);
      let facing = one.turn;
      let tilt = 0;
      let roll = 0;
      const tall = mood === "sit" ? 0.82 : 1;
      if (mood === "walk") {
        const s = Math.sin(t * 0.35 + phase);
        const go = Math.cos(t * 0.35 + phase) >= 0 ? 0 : Math.PI;
        place.x += Math.sin(one.turn) * s * STROLL;
        place.z += Math.cos(one.turn) * s * STROLL;
        facing += go;
        place.y += Math.abs(Math.sin(t * 5 + phase)) * 0.035;
      } else if (mood === "dance") place.y += Math.abs(Math.sin(t * 4.2 + (phase % 1) * 0.9)) * 0.16;
      else if (mood === "wave") roll = Math.sin(t * 5) * 0.16;
      else roll = Math.sin(t * 0.8 + phase) * 0.02;

      // Menengadah ke pesawat yang dekat
      world.copy(place).applyMatrix4(plot.tile.matrixWorld);
      const dx = plane.x - world.x;
      const dz = plane.z - world.z;
      const near = mood === "photo" ? 0 : Math.max(0, 1 - Math.hypot(dx, dz) / 9) * (plane.y > world.y ? 1 : 0);
      let away = Math.atan2(dx, dz) - facing;
      away = Math.atan2(Math.sin(away), Math.cos(away));
      const want = near > 0.02 ? away * Math.min(1, near * 2.4) * (mood === "sit" ? 0.35 : 0.8) : 0;
      one.look += (want - one.look) * ease;
      one.lean += (Math.min(1, near * 2) * -0.3 - one.lean) * ease;
      tilt = one.lean;

      if (one.hop > 0) {
        one.hop = Math.max(0, one.hop - dt * 1.7);
        place.y += Math.sin(one.hop * Math.PI) * 0.75;
      }
      euler.set(tilt, facing + one.look, roll);
      size.set(1, tall, 1);
      // Orang di petak yang tidak dituju sedikit lebih kecil geraknya, tapi tetap digambar.
      local.compose(place, turn.setFromEuler(euler), size);
      full.multiplyMatrices(plot.content.matrixWorld, local);
      body.setMatrixAt(i, full);
      head.setMatrixAt(i, full);
    });
    void active;
    body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
  }

  return {
    meshes: [body, head],
    update,
    /** Semua orang di satu petak melompat, bergiliran sedikit. */
    jump(id: string) {
      all.forEach((one, i) => { if (one.plot.id === id) one.hop = 1 + (i % 5) * 0.12; });
    },
    /** Posisi kepala di dunia, untuk balon ucapan. */
    headOf(index: number, out: Vector3) {
      const one = all[index];
      return out.copy(one.at).setY(one.at.y + 1.15).applyMatrix4(one.plot.content.matrixWorld);
    },
    ofPlot: (id: string) => all.flatMap((one, i) => (one.plot.id === id ? [i] : [])),
    plotOf: (index: number) => all[index].plot.id,
    count: all.length,
  };
}
export type People = ReturnType<typeof makePeople>;
