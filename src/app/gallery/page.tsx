import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Polaroids } from "@/components/Polaroids";
import { gallery, site } from "@/content/site";

export const metadata: Metadata = { title: `Photos and film, ${site.name}`, description: "Photography and cinematography by Nathanael Bernike.", alternates: { canonical: "/gallery" } };

export default function GalleryPage() {
  return (
    <main id="content" tabIndex={-1} className="page">
      <Link href="/#about" className="back">
        <Icon name="prev" size={18} />
        Back to the board
      </Link>
      <h1>Photos and film</h1>
      {gallery.photos.length + gallery.films.length === 0 ? (
        <>
          <p className="lead" style={{ marginTop: 22 }}>Still developing. Shake one if you are impatient.</p>
          <Polaroids />
        </>
      ) : (
        <div className="shots">
          {gallery.photos.map((p) => (
            <div key={p.file} className={`frame ${p.width >= p.height ? "wide" : "phone"}`}>
              <Image src={`/photos/${p.file}`} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 860px) 94vw, 620px" />
            </div>
          ))}
          {gallery.films.map((f) => (
            <div key={f.youtube} className="frame wide">
              <iframe src={`https://www.youtube-nocookie.com/embed/${f.youtube}`} title={f.title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen style={{ width: "100%", aspectRatio: "16 / 9", border: 0, display: "block" }} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
