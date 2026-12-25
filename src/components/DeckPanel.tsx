"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Part } from "@/components/Part";
import { type Project, projects } from "@/content/site";
import { listed } from "@/lib/bits";
import { set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** Pengganti kartu 3D: gambar layar lebar dengan ponsel di depannya, atau petak tempat proyeknya dibuat. */
function DeckStill({ project: p }: { project: Project }) {
  const wide = p.shots.find((s) => s.shape === "wide");
  const phone = p.shots.find((s) => s.shape === "phone");
  if (!wide) return p.art ? <Image className="deck-still art" src={`/places/${p.art}.webp`} alt="" width={900} height={760} sizes="(max-width: 860px) 92vw, 46vw" /> : null;
  return (
    <div className="deck-still">
      <Image src={`/projects/${p.slug}/${wide.file}`} alt={wide.alt} width={1600} height={960} sizes="(max-width: 860px) 92vw, 46vw" />
      {phone && <Image src={`/projects/${p.slug}/${phone.file}`} alt={phone.alt} width={780} height={1688} sizes="(max-width: 860px) 24vw, 11vw" />}
    </div>
  );
}

/** Teks di samping kartu proyek 3D. Tanpa 3D, semua proyek tampil sebagai daftar biasa. */
export function DeckPanel() {
  const card = useStore((s) => s.card);
  const flat = useStore((s) => s.stage === "off");
  const go = (i: number) => {
    const n = (i + projects.length) % projects.length;
    if (world.current) world.current.card(n);
    else set({ card: n });
  };
  return (
    <Part name="deck" title="projects-title">
      <div className="panel">
        <h2 id="projects-title" className="kicker">
          Projects
        </h2>
        <ul className="deck-list">
          {projects.map((p, i) => (
            <li key={p.slug} data-on={i === card || undefined} inert={!flat && i !== card}>
              {flat && <DeckStill project={p} />}
              <h3>{p.title}</h3>
              <p className="lead">{p.summary}</p>
              <p className="meta">
                {p.role} Built with {listed(p.tech.slice(0, 4))} in {p.year}.
              </p>
              <Link className="button solid" href={`/projects/${p.slug}`}>
                Open project
                <span className="sr-only">: {p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="deck-nav" role="group" aria-label="Browse projects">
          <button type="button" className="square" onClick={() => go(card - 1)} aria-label="Previous project">
            <Icon name="prev" />
          </button>
          <span aria-live="polite">
            {card + 1} of {projects.length}
          </span>
          <button type="button" className="square" onClick={() => go(card + 1)} aria-label="Next project">
            <Icon name="next" />
          </button>
        </div>
      </div>
    </Part>
  );
}
