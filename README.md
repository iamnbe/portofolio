# Portofolio Nathanael Bernike

Papan 5 x 5 petak yang bisa diterbangi. Tiga belas petak adalah semua tempat Nathan bekerja dan belajar sejak 2022,
dua belas sisanya masih kosong. Dari atas, petak yang terisi membentuk huruf N.

Next.js (App Router), TypeScript, dan Three.js. Modelnya dibuat dan dipanggang sendiri, tanpa aset 3D dari luar.

## Menjalankan di laptop

Butuh Node.js 20.9 atau lebih baru.

```
npm install
npm run dev
```

Buka http://localhost:3000.

## Mengubah isi

Semua teks dan data ada di `src/content/site.ts`, lengkap dengan penjelasannya.

| Yang mau ditambah | Caranya |
| --- | --- |
| Tangkapan layar proyek | Taruh di `public/projects/<slug>/`, daftarkan di `shots` milik proyeknya. Kartu 3D dan halaman proyeknya ikut berubah. |
| Foto kegiatan di satu tempat | Taruh di `public/photos/`, daftarkan di `photos` milik tempatnya |
| Foto dan film pilihan | Taruh di `public/photos/`, daftarkan di `gallery.photos`. Film cukup kode YouTube-nya di `gallery.films`. |
| Foto dan video profil | Ada di `public/me/`, teksnya di `me`. `sides.webp` berisi tiga foto berjajar, masing-masing 1000 x 1333, dengan wajah di titik yang sama supaya terlihat menoleh saat papannya berputar. |
| CV | Ganti `public/cv-nathanael-bernike.pdf` dengan berkas bernama sama, atau isi `contact.cv` |
| Tautan GitHub | Isi `contact.github` |

Selama masih kosong, situs menampilkan tempat kosong yang rapi.

Repository dan situsnya terbuka untuk umum. Sebelum menaruh tangkapan layar dari kantor, hapus dulu logo, nama toko,
kode, nama orang, email, dan tanggalnya dari gambarnya. Menutup, bukan memburamkan.

## Rahasia dan hint

- Sedikit guliran langsung meluncur ke bagian berikutnya, sesuai urutan. Satu dorongan roda, satu sapuan jari, atau satu tekanan tombol panah memindahkan satu bagian. Daftar tempat dan keahlian dibagi menjadi beberapa layar. Tanpa 3D, halamannya digulir seperti biasa.
- Panah kecil di kanan bawah melakukan hal yang sama tanpa menggulir.
- Papan foto di bagian profil punya tiga sisi. Ketuk untuk memutarnya. Ketuk videonya untuk berhenti atau jalan lagi.
- Tiap petak punya satu rahasia. Ketuk papannya. Petunjuknya ada di bawah teks dan di ucapan orang-orang kecil.
- Logo kiri atas terisi saat petaknya dilewati, dan berwarna saat rahasianya ditemukan. Kalau ketiga belasnya ketemu, pesan WhatsApp-nya berubah.
- Matahari di atas bisa digeser. Awalnya papan mengikuti jam pengunjung.
- Tahan "Look from above" untuk melihat dari atas.
- "Take the controls" menerbangkan pesawatnya: jari, mouse, atau tombol panah.
- Ctrl+K, atau garis miring, membuka menu cepat.
- Console browser menyapa dan punya perintah: `plot.night()`, `plot.flip()`, `plot.party()`, `plot.go(12)`.

## Letak kodenya

| Bagian | Berkas |
| --- | --- |
| Mesin 3D, kamera, dan masukan | `src/lib/world/engine.ts` |
| Yang bergerak di tiap petak dan rahasianya | `src/lib/world/actors.ts` |
| Warna langit dan cahaya per jam | `src/lib/world/light.ts` |
| Papan foto dan video profil | `src/lib/world/billboard.ts` dan `src/components/Me.tsx` |
| Kartu proyek | `src/lib/world/deck.ts` |
| Mode terbang | `src/lib/world/flight.ts` |
| Tombol panah, tempat berhenti, dan luncurannya | `src/components/Arrows.tsx` dan `src/lib/scroll.ts` |
| Satu gerakan roda, jari, atau tombol untuk satu bagian | `src/lib/pace.ts` |
| Tampilan halaman | `src/app/globals.css` dan `src/components/` |

## Mengubah modelnya

Modelnya ditulis sebagai kode di `tools/world/plots/`, lalu cahayanya dipanggang jadi satu gambar.
Folder ini tidak ikut dipasang oleh Vercel. Butuh Linux atau WSL dengan `gcc` dan `python3`.

```
cd tools/world
npm install
pip install xatlas numpy
node build.mjs --rays 144
```

Hasilnya tertulis ke `public/world/` dan `src/lib/world/layout.json`, sekitar delapan menit di dua inti prosesor.
Untuk mencoba cepat: `node build.mjs --only p13 --size 1024 --rays 16 --out /tmp/coba`.
Gambar diam di `public/places/` tidak ikut dibuat ulang.

## Menguji

- `?3d=force` memaksa 3D tetap jalan di komputer tanpa kartu grafis.
- `?3d=off` menampilkan versi tanpa 3D, yaitu yang dilihat perangkat yang tidak sanggup.

## Versi sebelumnya

- `versi-kamera`: kamera 3D dengan proyek di layarnya
- `versi-embun`: tampilan abu-abu dengan embun
