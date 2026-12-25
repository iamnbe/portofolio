import type { NextConfig } from "next";

const year = "public, max-age=31536000, immutable";
const config: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // Alamat berkas dunia 3D selalu membawa nomor versi, jadi aman disimpan lama oleh browser.
  headers: async () => [{ source: "/world/:file*", headers: [{ key: "Cache-Control", value: year }] }],
};

export default config;
