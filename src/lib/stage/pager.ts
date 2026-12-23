/** Arah perpindahan: 1 ke perhentian berikutnya, -1 ke sebelumnya, "first" dan "last" ke ujung. */
export type Step = 1 | -1 | "first" | "last";

/** Jeda minimal antarperpindahan, supaya satu putaran roda mouse tidak melompati beberapa bagian. */
const LOCK_MS = 620;
/** Jarak geser jari yang dihitung sebagai niat pindah, dalam piksel. */
const SWIPE = 32;

const keys: Record<string, Step> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Home: "first", End: "last" };

/** Panel yang lebih tinggi dari layar tetap bisa digulir sendiri sebelum pindah bagian. */
function panelCanScroll(target: EventTarget | null, direction: number) {
  const panel = target instanceof Element ? target.closest(".glass") : null;
  if (!panel || panel.scrollHeight <= panel.clientHeight + 1) return false;
  return direction > 0 ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1 : panel.scrollTop > 0;
}

/**
 * Satu gerakan kecil dari roda mouse, trackpad, jari, atau keyboard berarti pindah satu perhentian.
 * `go` mengembalikan false kalau sudah di ujung.
 */
export function listenForSteps(active: () => boolean, go: (step: Step) => boolean) {
  let lockedUntil = 0;
  let lastWheel = 0;
  let lastSize = 0;
  let pushed = 0;

  addEventListener(
    "wheel",
    (e) => {
      // Ctrl + roda adalah zoom, dan geser mendatar bukan urusan kita.
      if (!active() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || panelCanScroll(e.target, e.deltaY)) return;
      e.preventDefault();
      // Jam milik event, supaya tetap benar walau halaman sempat tersendat.
      const now = e.timeStamp;
      const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1);
      const paused = now - lastWheel > 140;
      // Trackpad terus mengirim sisa dorongan yang makin kecil. Gerakan baru dikenali dari jeda,
      // dari dorongan yang tiba-tiba menguat, atau dari roda mouse yang langkahnya selalu sama besar.
      const fresh = paused || size > lastSize * 1.4 + 4 || (size >= 50 && size === lastSize);
      lastWheel = now;
      lastSize = size;
      if (now < lockedUntil) {
        pushed = 0;
        return;
      }
      if (paused) pushed = 0;
      if (!fresh && pushed === 0) return;
      pushed += Math.sign(e.deltaY) * size;
      if (Math.abs(pushed) < 12) return;
      go(pushed > 0 ? 1 : -1);
      pushed = 0;
      lockedUntil = now + LOCK_MS;
    },
    { passive: false },
  );

  let start: { x: number; y: number; done: boolean } | null = null;
  addEventListener(
    "touchstart",
    (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      start = active() && e.touches.length === 1 && (visualViewport?.scale ?? 1) < 1.01 ? { x, y, done: false } : null;
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (!start || !active() || e.touches.length > 1) return;
      const up = start.y - e.touches[0].clientY;
      if (panelCanScroll(e.target, up)) {
        start = null;
        return;
      }
      // Di bagian pertama, tarikan ke bawah dibiarkan supaya muat ulang halaman tetap bisa.
      if (scrollY <= 0 && up < 0 && !start.done) return;
      if (e.cancelable) e.preventDefault();
      if (start.done || Math.abs(up) < SWIPE || Math.abs(up) < Math.abs(start.x - e.touches[0].clientX)) return;
      go(up > 0 ? 1 : -1);
      // Satu usapan satu bagian: sisa gerakan jari hanya mengusap embun.
      start.done = true;
    },
    { passive: false },
  );

  addEventListener("keydown", (e) => {
    if (!active() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = e.target instanceof Element && e.target.closest("button");
    const step = e.key === " " && !onButton ? (e.shiftKey ? -1 : 1) : keys[e.key];
    if (!step || (typeof step === "number" && panelCanScroll(e.target, step))) return;
    e.preventDefault();
    if (e.repeat && e.timeStamp < lockedUntil) return;
    lockedUntil = e.timeStamp + LOCK_MS;
    go(step);
  });
}
