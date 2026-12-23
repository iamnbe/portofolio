# Portofolio Nathanael Bernike

Next.js (App Router), TypeScript, Tailwind CSS, Three.js, dan GSAP.

## Menjalankan di laptop

Butuh Node.js 20.9 atau lebih baru.

```
npm install
npm run dev
```

Buka http://localhost:3000.

## Mengubah isi

- Semua teks: `src/content/site.ts`
- Sudut pandang, warna, dan embun tiap bagian: `src/lib/stage/scenes.ts`
- Gambar saat link dibagikan: `public/og.jpg`
- Gambar diam sebelum 3D muncul: `public/poster.webp` dan `public/poster-hp.webp`

## Catatan

Di perangkat tanpa kartu grafis, 3D tidak dimuat dan gambar diamnya yang tampil.
Untuk memaksa 3D tetap jalan saat menguji, buka http://localhost:3000/?3d=force.
