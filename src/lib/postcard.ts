import { GRID, placeOf } from "./bits";
import { clockText } from "./go";
import { get, set } from "./store";
import { world } from "./world/current";

const W = 1080;
const H = 1350;
const EDGE = 54;
const FOOT = 210;

/** Memotret papan apa adanya sekarang, lalu membingkainya jadi kartu pos. */
export function takePostcard() {
  const view = world.current;
  if (!view) return;
  const { section } = get();
  const caption = `Greetings from ${section.startsWith("stop:") ? placeOf(+section.slice(5)).org : section === "contact" ? "plot 14" : "the board"}`;
  const w = W - EDGE * 2;
  const h = H - EDGE - FOOT;
  const picture = view.shoot(w, h);
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const c = canvas.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-ysabeau");
  const text = css.getPropertyValue("--font-office");
  c.fillStyle = "#f8f5ec";
  c.fillRect(0, 0, W, H);
  c.save();
  c.beginPath();
  c.roundRect(EDGE, EDGE, w, h, 14);
  c.clip();
  c.drawImage(picture, EDGE, EDGE);
  c.restore();
  c.fillStyle = "#12261f";
  c.textBaseline = "alphabetic";
  let size = 64;
  do c.font = `460 ${size}px ${display}`; while (c.measureText(caption).width > w - 160 && --size > 30);
  c.fillText(caption, EDGE, H - 104);
  c.font = `480 31px ${text}`;
  c.fillStyle = "#4b5d56";
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  c.fillText(`${day}, ${clockText(get().hour)}. ${location.host}`, EDGE, H - 54);
  // Prangko: huruf N dari petak-petak
  GRID.forEach((row, y) => row.forEach((n, x) => { c.fillStyle = n ? "#b0205f" : "#e4decf"; c.beginPath(); c.roundRect(W - EDGE - 120 + x * 25, H - 164 + y * 25, 20, 20, 5); c.fill(); }));
  canvas.toBlob((blob) => {
    if (!blob) return;
    const old = get().postcard;
    set({ postcard: URL.createObjectURL(blob), menu: false });
    if (old) URL.revokeObjectURL(old);
  }, "image/jpeg", 0.9);
}
