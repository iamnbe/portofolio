import type { MetadataRoute } from "next";
import { projects } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/gallery", ...projects.map((p) => `/projects/${p.slug}`)];
  return pages.map((path) => ({ url: `${siteUrl}${path}` }));
}
