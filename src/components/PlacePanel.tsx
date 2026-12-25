"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Go } from "@/components/Go";
import { Sheet } from "@/components/Sheet";
import { type Place, places } from "@/content/site";
import { listed, placeOf } from "@/lib/bits";
import { set, useStore } from "@/lib/store";

/** Rincian lengkap satu tempat. */
export function PlacePanel() {
  const open = useStore((s) => s.open);
  const section = useStore((s) => s.section);
  // Isi terakhir dipertahankan selama panelnya bergerak menutup
  const [last, setLast] = useState<Place>(places[0]);
  useEffect(() => {
    if (open) setLast(placeOf(open));
    document.documentElement.toggleAttribute("data-panel", open !== null);
  }, [open]);
  const p = open ? placeOf(open) : last;
  const i = places.indexOf(p);
  const step = (d: number) => set({ open: places[(i + d + places.length) % places.length].n });
  return (
    <Sheet open={open !== null} onClose={() => set({ open: null })} className="place" label={`${p.role}, ${p.org}`}>
      <Image className="place-still" src={`/places/${p.n}.webp`} alt="" width={900} height={760} sizes="480px" key={p.n} />
      <p className="when">
        <b>{p.n}</b>
        {p.period}
      </p>
      <h2>{p.role}</h2>
      <p className="org">
        {p.org}
        {p.full && <small>{p.full}</small>}
        <small>{p.where}</small>
      </p>
      <ul className="points">
        {p.points.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      {p.tools && (
        <p className="tools">
          <b>Built with</b> {listed(p.tools)}
        </p>
      )}
      <div className="row">
        {p.project && (
          <Link className="button solid" href={`/projects/${p.project}`} onClick={() => set({ open: null })}>
            Open project
          </Link>
        )}
        {section !== `stop:${p.n}` && (
          <Go to={`stop:${p.n}`} className="button">
            Fly there
          </Go>
        )}
      </div>
      {p.photos.length > 0 ? (
        <div className="photos">
          {p.photos.map((f) => (
            <Image key={f.file} src={`/photos/${f.file}`} alt={f.alt} width={f.width} height={f.height} sizes="(max-width: 860px) 46vw, 220px" />
          ))}
        </div>
      ) : (
        <div className="photos" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      <div className="place-nav">
        <button type="button" onClick={() => step(-1)}>
          Newer
        </button>
        <button type="button" onClick={() => step(1)}>
          Older
        </button>
      </div>
    </Sheet>
  );
}
