/** Di Vercel alamat situs terisi otomatis. Isi NEXT_PUBLIC_SITE_URL kalau memakai domain sendiri. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
