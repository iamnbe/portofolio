import { BufferGeometry, Color, Group, LineBasicMaterial, LineSegments, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, Object3D, Texture, type WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import layout from "./layout.json";
import { paint, shared } from "./shading";

export type Person = { p: [number, number, number]; turn: number; color: string; mood: string };
export type PlotData = { cell: [number, number] | null; empty: boolean; people: Person[]; marks: Record<string, [number, number, number][]> };
export type Plot = PlotData & {
  id: string;
  /** Diputar saat petak dibalik. Titik putarnya di tengah tebal papan. */
  tile: Group;
  /** Isi petak, y = 0 di permukaan. */
  content: Object3D;
  nodes: Record<string, Object3D>;
  /** Tinggi diam petak. */
  rest: number;
  x: number;
  z: number;
};

export const SPACING = layout.spacing;
const MID = 0.5;

export type Model = { plots: Map<string, Plot>; plane: { root: Object3D; nodes: Record<string, Object3D>; marks: PlotData["marks"] }; material: ReturnType<typeof paint>; line: LineBasicMaterial };

const image = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error(src));
    img.src = src;
  });

/** Model dikirim dalam bentuk gzip. Browser lama yang tidak bisa membukanya memakai berkas utuh. */
async function download(base: string, onPart: (part: number) => void): Promise<ArrayBuffer> {
  const packed = typeof DecompressionStream === "function";
  const answer = await fetch(`${base}/${packed ? "world.bin" : "world.glb"}?v=${layout.version}`);
  if (!answer.ok || !answer.body) throw new Error(`world ${answer.status}`);
  const size = Number(answer.headers.get("content-length")) || (packed ? 1_400_000 : 3_000_000);
  let got = 0;
  const counted = answer.body.pipeThrough(new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({ transform(part, out) { got += part.byteLength; onPart(Math.min(1, got / size)); out.enqueue(part); } }));
  return new Response(packed ? counted.pipeThrough(new DecompressionStream("gzip")) : counted).arrayBuffer();
}

export async function loadModel(renderer: WebGLRenderer, base: string, light: string, onPart: (part: number) => void): Promise<Model> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [gltf, picture] = await Promise.all([
    download(base, (p) => onPart(p * 0.85)).then((data) => loader.parseAsync(data, "")),
    image(`${base}/${light}?v=${layout.version}`),
  ]);
  onPart(0.92);
  const texture = new Texture(picture);
  texture.colorSpace = NoColorSpace;
  texture.flipY = false;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  shared.uLight.value = texture;

  const material = paint();
  const line = new LineBasicMaterial({ color: new Color("#1d3a33"), transparent: true, opacity: 0.2, depthWrite: false });
  const plots = new Map<string, Plot>();
  let plane: Model["plane"] | null = null;

  for (const root of [...gltf.scene.children]) {
    const data = (layout.plots as unknown as Record<string, PlotData>)[root.name];
    const nodes: Record<string, Object3D> = {};
    root.traverse((o) => {
      if (o instanceof LineSegments) {
        o.material = line;
        o.renderOrder = 2;
      } else if (o instanceof Mesh) {
        o.material = material;
        o.castShadow = o.receiveShadow = true;
        (o.geometry as BufferGeometry).computeBoundingSphere();
      }
    });
    // Nama simpul berbentuk "p13.pin". GLTFLoader membuang titiknya.
    for (const o of root.children) nodes[o.name.replace(root.name, "").replace(/^\./, "")] = o;
    if (root.name === "plane") {
      plane = { root, nodes, marks: data.marks };
      continue;
    }
    const [c, r] = data.cell!;
    const tile = new Group();
    const x = (c - 2) * SPACING;
    const z = (r - 2) * SPACING;
    const rest = data.empty ? layout.drop : 0;
    tile.position.set(x, rest - MID, z);
    root.position.y = MID;
    tile.add(root);
    plots.set(root.name, { ...data, id: root.name, tile, content: root, nodes, rest, x, z });
  }
  onPart(1);
  return { plots, plane: plane!, material, line };
}
