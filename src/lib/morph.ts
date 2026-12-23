import { gsap } from "gsap";
import { stage } from "./stage/current";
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

const rectOf = (element: Element): Rect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

const canMorph = () => stage.current !== null && !matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Layar kamera membesar menjadi gambar utama halaman detail. */
export async function openProject(href: string, cover: string | null, navigate: Navigate) {
  if (!canMorph()) return navigate(href);
  const root = document.documentElement;
  const picture = float(stage.current!.screenRect(), cover);
  root.classList.add("morphing");
  gsap.from(picture, { opacity: 0, duration: 0.15 });
  navigate(href);
  const target = await waitFor(() => document.querySelector("[data-cover]"));
  if (target) {
    await frame();
    await gsap.to(picture, { ...rectOf(target), borderRadius: 16, duration: 0.85, ease: "power3.inOut" });
  }
  root.classList.remove("morphing");
  picture.remove();
}

/** Kebalikannya: gambar utama mengecil kembali ke layar kamera. */
export async function closeProject(slug: string, cover: string | null, navigate: Navigate) {
  const source = document.querySelector("[data-cover]");
  if (!canMorph() || !source) return navigate(`/#${slug}`);
  const picture = float(rectOf(source), cover);
  navigate("/", { scroll: false });
  const section = await waitFor(() => document.documentElement.classList.contains("stage-on") && document.getElementById(slug));
  if (section) {
    scrollTo({ top: section.offsetTop + section.offsetHeight / 2 - innerHeight / 2, behavior: "instant" });
    stage.current!.jump();
    await gsap.to(picture, { ...stage.current!.screenRect(), borderRadius: 4, duration: 0.8, ease: "power3.inOut" });
    await gsap.to(picture, { opacity: 0, duration: 0.2 });
  }
  picture.remove();
}
