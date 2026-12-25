import { backTo, gliding, goTo, halt, hasNext, setPaced, spot, step, type Way } from "./scroll";

/**
 * Sedikit guliran langsung meluncur ke tempat berhenti berikutnya, sesuai urutan halamannya.
 * Satu gerakan memindahkan satu tempat: satu dorongan roda, satu sapuan jari, atau satu tekanan tombol.
 * Daftar tempat dan keahlian lebih panjang dari layar, jadi masing-masing punya beberapa tempat berhenti.
 */

/** Jeda yang menandai dorongan roda baru, dan jarak terpendek antara dua perpindahan, dalam milidetik. */
const PAUSE = 300;
const REST = 500;
/** Sejauh apa roda dan jari bergerak sebelum halamannya berpindah, dalam piksel. */
const NUDGE = 8;
const SWIPE = 16;

/**
 * Rata-rata bergerak beserta puncak dan lembahnya. Rata-ratanya mengikuti waktu, bukan jumlah kiriman, jadi hasilnya sama
 * di layar yang lambat. Puncaknya turun pelan, jadi roda yang diputar melambat tetap terhitung.
 */
function wave() {
  let high = 0;
  let low = 0;
  let dipped = false;
  return {
    mean: 0,
    start(v: number) { this.mean = high = low = v; dipped = false; },
    add(v: number, gap: number) {
      this.mean += (v - this.mean) * (1 - Math.exp(-gap / 45));
      high = Math.max(this.mean, high * Math.exp(-gap / 2000));
      dipped ||= this.mean < high * 0.5;
      low = dipped ? Math.min(low, this.mean) : this.mean;
    },
    /** Masih hampir sekuat puncaknya. */
    steady() { return this.mean > high * 0.7; },
    /** Sudah turun lebih dari separuh, lalu naik lagi dengan jelas. */
    risen() { return dipped && this.mean > low * 2; },
  };
}

export function pace() {
  const root = document.documentElement;
  /** Panel yang terbuka mengatur gulirannya sendiri, di mode terbang tidak ada yang digulir, dan halaman yang diperbesar digeser biasa. */
  const elsewhere = () => root.hasAttribute("data-flying") || (visualViewport?.scale ?? 1) > 1.02 || !!document.querySelector("dialog[open]");
  /** Di ujung halaman gerakannya dibiarkan untuk browser, misalnya menarik ke bawah untuk memuat ulang. */
  const mine = (way: Way) => gliding() || hasNext(way);

  /* ---------- Roda mouse dan trackpad ---------- */

  let last = -Infinity;
  let fired = -Infinity;
  let way: Way = 1;
  let sum = 0;
  let done = false;
  const sizes = wave();
  const speeds = wave();
  /** Waktu bingkai layar terakhir, selama rodanya dipakai. */
  let beat = 0;
  let beating = false;
  const tick = (now: number) => {
    beat = now;
    beating = now - last < 2000;
    if (beating) requestAnimationFrame(tick);
  };

  /**
   * Trackpad masih mengirim sisa luncuran sekitar satu detik setelah jarinya diangkat, dan sisa itu tidak boleh ikut
   * memindahkan halaman. Yang memindahkan: dorongan baru, atau roda yang masih terus diputar saat luncurannya selesai.
   */
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || elsewhere()) return;
    const delta = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1);
    const size = Math.abs(delta);
    if (!size || Math.abs(e.deltaX) > size) return;
    const turn: Way = delta > 0 ? 1 : -1;
    const now = e.timeStamp;
    const gap = now - last;
    last = now;
    // Saat layarnya tersendat, kiriman rodanya menumpuk. Jeda seperti itu tidak dihitung sebagai jeda dari jarinya.
    if (gap > PAUSE + performance.now() - beat || (turn !== way && size > 3)) {
      way = turn;
      done = false;
      sum = 0;
      sizes.start(size);
      speeds.start(0);
    } else {
      const span = Math.max(16, gap);
      sizes.add(size, span);
      speeds.add(size / span, span);
      if (done && sizes.mean > 10 && sizes.risen() && speeds.risen()) {
        done = false;
        sum = 0;
        sizes.start(sizes.mean);
        speeds.start(speeds.mean);
      }
    }
    if (!beating) { beating = true; beat = performance.now(); requestAnimationFrame(tick); }
    if (!mine(way)) return;
    if (e.cancelable) e.preventDefault();
    sum += size;
    const again = done && !gliding() && sizes.mean > 3 && sizes.steady() && speeds.steady();
    if (now - fired < REST || !(again || (!done && sum >= NUDGE))) return;
    fired = now;
    done = true;
    step(way);
  }

  /* ---------- Jari ---------- */

  let touch: { x: number; y: number; mode: "" | "mine" | "free"; done: boolean } | null = null;

  function press(e: TouchEvent) {
    const t = e.touches[0];
    const free = e.touches.length > 1 || elsewhere() || !!(e.target as Element).closest?.("input, .above");
    touch = { x: t.clientX, y: t.clientY, mode: free ? "free" : "", done: false };
  }
  function drag(e: TouchEvent) {
    if (!touch || touch.mode === "free") return;
    if (e.touches.length > 1) { touch.mode = "free"; return; }
    const dx = e.touches[0].clientX - touch.x;
    const dy = e.touches[0].clientY - touch.y;
    const turn: Way = dy < 0 ? 1 : -1;
    if (!touch.mode) {
      if (Math.hypot(dx, dy) < 4) return;
      // Geseran mendatar milik papan dan kartu proyek
      touch.mode = Math.abs(dx) > Math.abs(dy) || !mine(turn) ? "free" : "mine";
      if (touch.mode === "free") return;
    }
    if (e.cancelable) e.preventDefault();
    // Jempol yang memutar papan atau kartu sering melengkung, jadi arahnya harus tetap jelas ke atas atau ke bawah
    if (touch.done || Math.abs(dy) < SWIPE || Math.abs(dx) > Math.abs(dy)) return;
    touch.done = true;
    step(turn);
  }
  const release = (e: TouchEvent) => { if (!e.touches.length) touch = null; };

  /* ---------- Papan ketik ---------- */

  const KEYS: Record<string, Way> = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };
  function key(e: KeyboardEvent) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || elsewhere()) return;
    const at = e.target as Element;
    if (at.closest?.("input, textarea, select") || (e.key === " " && at.closest?.("button"))) return;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      goTo(e.key === "Home" ? "hero" : "contact");
      return;
    }
    const turn = KEYS[e.key];
    if (!turn) return;
    e.preventDefault();
    if (!e.repeat || !gliding()) step(e.key === " " && e.shiftKey ? -1 : turn);
  }

  /* ---------- Ukuran layar berubah: tetap di tempat yang sama ---------- */

  let here = spot();
  let idle: ReturnType<typeof setTimeout> | undefined;
  let sizing: ReturnType<typeof setTimeout> | undefined;
  const moved = () => { clearTimeout(idle); idle = setTimeout(() => { if (!sizing) here = spot(); }, 120); };
  const resized = () => { clearTimeout(sizing); sizing = setTimeout(() => { sizing = undefined; if (here) backTo(here); }, 180); };

  setPaced(true);
  addEventListener("wheel", wheel, { passive: false });
  addEventListener("touchstart", press, { passive: true });
  addEventListener("touchmove", drag, { passive: false });
  addEventListener("touchend", release, { passive: true });
  addEventListener("touchcancel", release, { passive: true });
  addEventListener("keydown", key);
  addEventListener("scroll", moved, { passive: true });
  addEventListener("resize", resized);
  return () => {
    setPaced(false);
    clearTimeout(idle);
    clearTimeout(sizing);
    halt();
    removeEventListener("wheel", wheel);
    removeEventListener("touchstart", press);
    removeEventListener("touchmove", drag);
    removeEventListener("touchend", release);
    removeEventListener("touchcancel", release);
    removeEventListener("keydown", key);
    removeEventListener("scroll", moved);
    removeEventListener("resize", resized);
  };
}
