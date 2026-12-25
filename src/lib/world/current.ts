import type { World } from "./engine";

/** Dunia 3D yang sedang berjalan. Hanya ada satu, dan tetap hidup saat pindah halaman. */
export const world: { current: World | null } = { current: null };
