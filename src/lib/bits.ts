import { places, type Project } from "@/content/site";

/**
 * Lima kali lima petak. Angka adalah nomor petak yang terisi, 0 petak kosong.
 * Tiga belas petak terisi membentuk huruf N.
 */
export const GRID = [
  [5, 0, 0, 0, 13],
  [4, 6, 0, 0, 12],
  [3, 0, 7, 0, 11],
  [2, 0, 0, 8, 10],
  [1, 0, 0, 0, 9],
];
/** Alamat bagian di belakang tanda pagar. "deck" menjadi "projects", "stop:12" menjadi "stop-12". */
export const anchor = (part: string) => ({ hero: "top", deck: "projects" })[part] ?? part.replace(":", "-");
/** "A, B, and C" */
export const listed = (items: string[]) => new Intl.ListFormat("en").format(items);
export const placeOf = (n: number) => places.find((p) => p.n === n)!;
export const TOTAL = places.length;
/** Gambar kartu sebuah proyek, dan ponsel di depannya. */
export const cardShots = ({ shots }: Project) => {
  const phones = shots.filter((s) => s.shape === "phone");
  return { wide: shots.find((s) => s.shape === "wide"), phone: phones.find((s) => s.front) ?? phones[0] };
};
/**
 * Jarak dari batas dua bagian tempat kameranya mulai berpindah, sebagai pecahan tinggi layar.
 * Dipakai mesin 3D dan tombol panah, supaya keduanya sepakat kapan pandangannya diam.
 */
export const SPAN = 0.46;
