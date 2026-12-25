"use client";

import Image from "next/image";
import Link from "next/link";
import { places } from "@/content/site";
import { set, useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** Rute pengalaman: satu bagian halaman untuk tiap petak. */
export function Stops() {
  const section = useStore((s) => s.section);
  const found = useStore((s) => s.found);
  const flat = useStore((s) => s.stage === "off");
  return places.map((p) => {
    const on = flat || section === `stop:${p.n}`;
    const got = found.includes(p.n);
    return (
      <article key={p.n} className="stop" data-part={`stop:${p.n}`} id={`stop-${p.n}`} data-on={on || undefined}>
        <div className="track">
          <div className="pin">
            {flat && <Image className="still" src={`/places/${p.n}.webp`} alt="" width={900} height={760} sizes="(max-width: 860px) 100vw, 54vw" />}
            <div className="panel" inert={!on}>
              <p className="when">
                <b>{p.n}</b>
                {p.period}
              </p>
              <h3>{p.role}</h3>
              <p className="org">{p.org}</p>
              <p className="lead">{p.line}</p>
              <div className="row">
                <button type="button" className="button solid" onClick={() => set({ open: p.n })}>
                  Read the details
                  <span className="sr-only">: {p.org}</span>
                </button>
                {p.project && (
                  <Link className="button" href={`/projects/${p.project}`}>
                    Open project
                  </Link>
                )}
              </div>
              {!flat && (
                <button type="button" className="hint" data-found={got || undefined} onClick={() => world.current?.poke(p.n)}>
                  <i aria-hidden="true" />
                  {got ? p.found : p.hint}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  });
}
