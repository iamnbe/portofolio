import { gsap } from "gsap";
import type { Step } from "./stage/pager";

/**
 * Perpindahan di halaman utama. Film di atas punya beberapa adegan, masing-masing setinggi satu layar.
 * Di bawahnya ada bagian biasa yang ditandai data-section.
 */
const pin = () => document.querySelector<HTMLElement>("[data-pin]");
const film = () => pin()?.parentElement ?? null;

export const isStill = () => document.documentElement.classList.contains("stage-off");
export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tinggi satu adegan dan nomor adegan terakhir. Tanpa 3D, film hanya satu adegan. */
export function filmSize() {
  const box = film();
  return { height: pin()?.offsetHeight || innerHeight, last: isStill() || !box ? 0 : Number(box.dataset.last) };
}

let tween: gsap.core.Tween | null = null;
let goal = 0;

export const stopGlide = () => {
  tween?.kill();
  tween = null;
};
/** Tujuan luncuran yang sedang berjalan, atau null kalau halaman diam. */
export const glideGoal = () => (tween ? goal : null);

export function glideTo(top: number) {
  stopGlide();
  goal = Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight));
  const distance = Math.abs(goal - scrollY);
  if (distance < 1) return;
  if (prefersStill()) return scrollTo({ top: goal, behavior: "instant" });
  const at = { y: scrollY };
  tween = gsap.to(at, {
    y: goal,
    duration: distance > innerHeight * 1.5 ? 1.9 : 1.35,
    ease: "power2.inOut",
    onUpdate: () => scrollTo({ top: at.y, behavior: "instant" }),
    onComplete: () => void (tween = null),
  });
}

export const glideToElement = (element: Element) => glideTo(element.getBoundingClientRect().top + scrollY);
export const glideToScene = (scene: number) => glideTo(scene * filmSize().height);

/** Semua tempat berhenti dari atas ke bawah. */
function stops() {
  const { height, last } = filmSize();
  const scenes = Array.from({ length: last + 1 }, (_, i) => i * height);
  const sections = [...document.querySelectorAll("[data-section]")].map((s) => s.getBoundingClientRect().top + scrollY);
  const end = document.documentElement.scrollHeight - innerHeight;
  return [...scenes, ...sections].map((top) => Math.min(top, end));
}

/** Pindah satu tempat berhenti. Mengembalikan false kalau sudah di ujung. */
export function step(direction: Step) {
  const all = stops();
  const from = glideGoal() ?? scrollY;
  const next =
    direction === "first" ? 0 : direction === "last" ? all[all.length - 1] : direction > 0 ? all.find((top) => top > from + 8) : all.findLast((top) => top < from - 8);
  if (next === undefined || (Math.abs(next - from) < 1 && !tween)) return false;
  glideTo(next);
  return true;
}

export function edges() {
  const all = stops();
  return { first: scrollY < 8, last: scrollY > all[all.length - 1] - 8 };
}
