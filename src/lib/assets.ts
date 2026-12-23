import type { Project, Shot } from "@/content/site";

export const shotUrl = (project: Project, shot: Shot) => `/projects/${project.slug}/${shot.file}`;
export const coverUrl = (project: Project) => (project.shots[0] ? shotUrl(project, project.shots[0]) : null);
export const wideUrls = (project: Project) => project.shots.filter((shot) => shot.shape === "wide").map((shot) => shotUrl(project, shot));
/** Versi kecil dari gambar, dibuat otomatis oleh Next.js. */
export const smallUrl = (url: string) => `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`;
export const shotSize = { wide: { width: 1600, height: 960 }, phone: { width: 780, height: 1688 } };
