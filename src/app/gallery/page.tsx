import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { gallery, labels, site } from "@/content/site";

export const metadata: Metadata = {
  title: `${gallery.title}, ${site.name}`,
  description: gallery.body,
  alternates: { canonical: "/gallery" },
};

const PHOTO_SLOTS = [3 / 2, 4 / 5, 3 / 2, 4 / 5, 3 / 2, 3 / 2];

export default function GalleryPage() {
  return (
    <main id="content" tabIndex={-1} className="dark-page iris">
      <div className="page-width">
        <Link href="/#gallery" className="chip back-link">
          {labels.back}
        </Link>
        <h1 className="section-title project-title mt-4">{gallery.title}</h1>

        <div className="photo-grid mt-12">
          {gallery.photos.map((photo) => (
            <Image key={photo.file} src={`/gallery/${photo.file}`} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 700px) 92vw, 580px" className="shot" />
          ))}
          {gallery.photos.length === 0 &&
            PHOTO_SLOTS.map((ratio, i) => (
              <p key={i} className="to-be-added slot" style={{ aspectRatio: ratio }}>
                {labels.photoSlot}
              </p>
            ))}
        </div>

        <div className="mt-6 grid gap-6">
          {gallery.films.map((film) => (
            <iframe
              key={film.youtube}
              src={`https://www.youtube-nocookie.com/embed/${film.youtube}`}
              title={film.title}
              loading="lazy"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
              className="shot aspect-video"
            />
          ))}
          {gallery.films.length === 0 && <p className="to-be-added slot aspect-video">{labels.filmSlot}</p>}
        </div>
      </div>
    </main>
  );
}
