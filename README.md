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

- Semua teks dan data proyek: `src/content/site.ts`
- Tangkapan layar proyek: `public/projects/<slug>/`, lalu daftarkan di `shots`
- Foto galeri: `public/gallery/`, lalu daftarkan di `gallery.photos`
- CV: taruh PDF di `public/`, lalu isi `contact.cv`
- Proyek yang tampil di layar kamera: `film.projects` di `src/content/site.ts`
- Gerakan kamera 3D: `src/lib/stage/engine.ts`
- Karakter 3D: `src/lib/stage/character.ts`
- Gambar saat link dibagikan: `public/og.jpg`
- Gambar diam sebelum 3D muncul: `public/poster.webp` dan `public/poster-hp.webp`

## Catatan

Di perangkat tanpa kartu grafis, 3D tidak dimuat dan gambar diamnya yang tampil.
Untuk memaksa 3D tetap jalan saat menguji, buka http://localhost:3000/?3d=force.

Versi sebelumnya (tampilan abu-abu dengan embun) tersimpan di branch `versi-embun`.
