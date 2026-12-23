import type { Project, Shot } from "@/content/site";

export const shotUrl = (project: Project, shot: Shot) => `/projects/${project.slug}/${shot.file}`;
export const coverUrl = (project: Project) => (project.shots[0] ? shotUrl(project, project.shots[0]) : null);
export const shotSize = { wide: { width: 1600, height: 960 }, phone: { width: 780, height: 1688 } };
