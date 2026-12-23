import * as THREE from "three";
import { career } from "@/content/site";

/** Tahun yang tercetak di ring lensa, dari pengalaman pertama sampai terakhir. */
const years = career.map((job) => job.year);
const FIRST_YEAR = Math.min(...years);
const LAST_YEAR = Math.max(...years);
const YEAR_STEP = 0.07;

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const TAU = Math.PI * 2;

/** Tekstur yang digambar langsung di browser, jadi tidak ada file gambar yang perlu diunduh. */
export function paint(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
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

/** Cahaya bulat yang memudar ke tepi. */
export const softLight = (inner: string) =>
  paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

/** Tampilan proyek di balik kaca bersudut bulat. */
export const glassPane = (image: HTMLImageElement) =>
  paint(512, 308, (c, w, h) => {
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 26);
    c.clip();
    if (image.naturalWidth) c.drawImage(image, 0, 0, w, h);
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(255,255,255,.26)");
    g.addColorStop(0.35, "rgba(12,16,20,.12)");
    g.addColorStop(1, "rgba(12,16,20,.5)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 5;
    c.strokeStyle = "rgba(225,238,246,.6)";
    c.beginPath();
    c.roundRect(3, 3, w - 6, h - 6, 25);
    c.stroke();
  });

/** Dinding miring berisi semua tampilan proyek, untuk layar kamera di akhir film. */
export const projectWall = (images: HTMLImageElement[]) =>
  paint(1600, 908, (c, w, h) => {
    c.fillStyle = "#0a0d0f";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.rotate(-0.12);
    c.translate(-w / 2, -h / 2);
    for (let i = 0; i < 16 && images.length; i++) {
      const row = Math.floor(i / 4);
      const x = -210 + (i % 4) * 512 - (row % 2) * 120;
      const y = -190 + row * 316;
      const image = images[(i * 5) % images.length];
      c.save();
      c.beginPath();
      c.roundRect(x, y, 490, 294, 20);
      c.clip();
      if (image.naturalWidth) c.drawImage(image, x, y, 490, 294);
      c.restore();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "rgba(6,10,13,.5)";
    c.fillRect(0, 0, w, h);
  });
