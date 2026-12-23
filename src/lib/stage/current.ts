import type { StageHandle } from "./engine";

/** Kanvas 3D yang sedang hidup. Null selama belum dimuat, atau kalau perangkat tidak mendukung. */
export const stage: { current: StageHandle | null } = { current: null };
