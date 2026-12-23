import * as THREE from "three";
import { FIRST_YEAR, LAST_YEAR, YEAR_STEP } from "./scenes";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const TAU = Math.PI * 2;

/** Tekstur yang digambar langsung di browser, jadi tidak ada file gambar yang perlu diunduh. */
export function paint(w: number, h: number, draw: Draw, data = false) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  if (data) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  else texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export const filmStrip = () =>
  paint(1024, 330, (c, w, h) => {
    c.fillStyle = "rgba(44,47,50,.88)";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(190,195,198,.55)";
    for (let i = 0; i < 4; i++) c.fillRect(20 + i * 256, 58, 216, 214);
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 32; i++) {
      c.fillRect(8 + i * 32, 14, 16, 24);
      c.fillRect(8 + i * 32, h - 38, 16, 24);
    }
  });

export const circuitBoard = () =>
  paint(1024, 440, (c, w, h) => {
    c.fillStyle = "#26403a";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#7d9c92";
    c.fillStyle = "#c9ced0";
    c.lineWidth = 4;
    for (let i = 0; i < 26; i++) {
      const x = i * 41 + 10;
      const edge = i % 2 ? 0 : h;
      const dir = i % 2 ? 1 : -1;
      const length = 60 + ((i * 53) % 110);
      c.beginPath();
      c.moveTo(x, edge);
      c.lineTo(x, edge + dir * length);
      c.lineTo(x + 34, edge + dir * (length + 34));
      c.lineTo(x + 34, edge + dir * (length + 70));
      c.stroke();
      c.beginPath();
      c.arc(x + 34, edge + dir * (length + 74), 8, 0, TAU);
      c.fill();
    }
  });

export const shutterDial = () =>
  paint(256, 256, (c) => {
    c.fillStyle = "#c3c8cc";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#1b1a1c";
    c.font = "600 26px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    ["1000", "500", "250", "125", "60", "30", "15", "B"].forEach((label, i) => {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 4);
      c.fillText(label, 0, -92);
      c.restore();
    });
  });

export const yearRing = (font: string) =>
  paint(4096, 160, (c, w, h) => {
    c.fillStyle = "#17161a";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `600 82px ${font}`;
    for (let i = 0; i < 14; i++) {
      const x = (i + 1) * YEAR_STEP * w;
      c.fillStyle = "#8b9490";
      for (let j = 1; j < 6; j++) c.fillRect(x + (j * YEAR_STEP * w) / 6 - 2, h - 34, 4, 24);
      c.fillStyle = "#f4f6f4";
      c.fillRect(x - 3, h - 44, 6, 34);
      if (FIRST_YEAR + i <= LAST_YEAR) c.fillText(String(FIRST_YEAR + i), x, 60);
    }
  });

export const nameRing = (font: string) =>
  paint(1024, 1024, (c) => {
    c.fillStyle = "#0f0e10";
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#d5d9d7";
    c.font = `500 44px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const text = "NATHANAEL BERNIKE    TANGERANG    ".repeat(2);
    [...text].forEach((char, i) => {
      c.save();
      c.translate(512, 512);
      c.rotate((i / text.length) * TAU);
      c.fillText(char, 0, -452);
      c.restore();
    });
  });

export const aperture = () =>
  paint(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 20, 256, 256, 256);
    const stops: [number, string][] = [[0, "#050406"], [0.36, "#0a070a"], [0.38, "#1a2126"], [0.62, "#33434e"], [0.66, "#101a26"], [1, "#080608"]];
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#0a121c";
    c.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 92, 256 + Math.sin(a) * 92);
      c.lineTo(256 + Math.cos(a + 0.9) * 165, 256 + Math.sin(a + 0.9) * 165);
      c.stroke();
    }
  });

export const softShadow = () =>
  paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, "rgba(10,8,10,.55)");
    g.addColorStop(0.5, "rgba(10,8,10,.2)");
    g.addColorStop(1, "rgba(10,8,10,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

/** Derau halus yang bisa diulang tanpa sambungan, untuk ketebalan embun. */
export const mistNoise = () =>
  paint(
    256,
    256,
    (c) => {
      const layer = (n: number) => {
        const grid = Array.from({ length: n * n }, Math.random);
        const at = (i: number, j: number) => grid[(j % n) * n + (i % n)];
        const smooth = (t: number) => t * t * (3 - 2 * t);
        const mix = (a: number, b: number, t: number) => a + (b - a) * t;
        return (u: number, v: number) => {
          const x = u * n;
          const y = v * n;
          const i = Math.floor(x);
          const j = Math.floor(y);
          const f = smooth(x - i);
          return mix(mix(at(i, j), at(i + 1, j), f), mix(at(i, j + 1), at(i + 1, j + 1), f), smooth(y - j));
        };
      };
      const layers: [ReturnType<typeof layer>, number][] = [[layer(4), 0.5], [layer(8), 0.27], [layer(16), 0.15], [layer(48), 0.08]];
      const image = c.createImageData(256, 256);
      for (let p = 0; p < 256 * 256; p++) {
        const u = (p % 256) / 256;
        const v = Math.floor(p / 256) / 256;
        const value = layers.reduce((sum, [noise, weight]) => sum + noise(u, v) * weight, 0) * 255;
        image.data.set([value, value, value, 255], p * 4);
      }
      c.putImageData(image, 0, 0);
    },
    true,
  );

/** Isi layar kamera untuk proyek yang belum punya tangkapan layar. */
export const blankScreen = (title: string, note: string, font: string) =>
  paint(900, 510, (c, w, h) => {
    c.fillStyle = "#1d1f21";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5c6164";
    c.lineWidth = 3;
    c.setLineDash([14, 12]);
    c.strokeRect(34, 34, w - 68, h - 68);
    c.fillStyle = "#e4e6e7";
    c.textAlign = "center";
    c.font = `600 54px ${font}`;
    c.fillText(title, w / 2, h / 2 - 8, w - 130);
    c.fillStyle = "#a9aeb1";
    c.font = "400 30px sans-serif";
    c.fillText(note, w / 2, h / 2 + 50);
  });
