import { gsap } from "gsap";
import { prefersStill } from "./scroll";
import type { Rect } from "./stage/engine";

type Navigate = (href: string, options?: { scroll?: boolean }) => void;

const frame = () => new Promise((done) => requestAnimationFrame(done));

/** Menunggu sampai halaman tujuan tampil. Menyerah setelah 3 detik supaya tidak pernah macet. */
async function waitFor<T>(find: () => T | null | undefined | false) {
  const limit = performance.now() + 3000;
  while (performance.now() < limit) {
    const found = find();
    if (found) return found;
    await frame();
  }
  return null;
}

/** Salinan gambar yang melayang di atas halaman selama perpindahan. */
function float(rect: Rect, cover: string | null) {
  const element = document.createElement("div");
  element.className = "morph";
  element.setAttribute("aria-hidden", "true");
  if (cover) element.style.backgroundImage = `url("${cover}")`;
  document.body.append(element);
  gsap.set(element, rect);
  return element;
}

export const rectOf = (element: Element): Rect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

/** Gambar di `from` membesar menjadi gambar utama halaman detail. */
export async function openProject(href: string, cover: string | null, from: Rect | null, navigate: Navigate) {
  if (!from || prefersStill()) return navigate(href);
  const root = document.documentElement;
  const picture = float(from, cover);
  root.classList.add("morphing");
  gsap.from(picture, { opacity: 0, duration: 0.15 });
  navigate(href);
  const target = await waitFor(() => document.querySelector("[data-cover]"));
  if (target) {
    await frame();
    await gsap.to(picture, { ...rectOf(target), borderRadius: 16, duration: 0.85, ease: "power3.inOut" });
    // Salinannya baru dilepas setelah gambar yang asli selesai dimuat.
    await waitFor(() => [...target.querySelectorAll("img")].every((image) => image.complete));
  }
  root.classList.remove("morphing");
  picture.remove();
}

/** Kebalikannya: gambar utama mengecil kembali ke kartu proyeknya di halaman utama. */
export async function closeProject(slug: string, cover: string | null, navigate: Navigate) {
  const source = document.querySelector("[data-cover]");
  if (prefersStill() || !source) return navigate(`/#${slug}`);
  const picture = float(rectOf(source), cover);
  navigate("/", { scroll: false });
  const card = await waitFor(() => document.getElementById(slug));
  if (card) {
    showCard(card);
    await frame();
    await gsap.to(picture, { ...rectOf(card.querySelector("[data-picture]") ?? card), borderRadius: 20, duration: 0.8, ease: "power3.inOut" });
    await gsap.to(picture, { opacity: 0, duration: 0.2 });
  }
  picture.remove();
}

/** Menaruh satu kartu proyek tepat di tengah, tanpa animasi. */
export function showCard(card: HTMLElement) {
  const row = card.parentElement!;
  row.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - row.clientWidth / 2, behavior: "instant" });
  const box = card.getBoundingClientRect();
  scrollTo({ top: box.top + scrollY - Math.max(80, (innerHeight - box.height) / 2), behavior: "instant" });
}
