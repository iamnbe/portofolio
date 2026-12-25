"use client";

import Image from "next/image";
import { useState } from "react";
import { gallery } from "@/content/site";

const TILT = [-5, 3, -2, 6, -4];

/** Foto Nathan. Selama belum ada fotonya, yang tampil adalah polaroid yang belum tercuci dan bisa dikocok. */
export function Polaroids() {
  const [shaken, setShaken] = useState(0);
  const { photos } = gallery;
  return (
    <div className="polaroids">
      {photos.length > 0
        ? photos.slice(0, 5).map((p, i) => (
            <figure key={p.file} style={{ rotate: `${TILT[i % 5]}deg` }}>
              <Image src={`/photos/${p.file}`} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 860px) 44vw, 240px" />
            </figure>
          ))
        : TILT.map((r, i) => (
            <button key={r} type="button" style={{ rotate: `${r}deg` }} data-shake={shaken > 0 && shaken % 5 === i ? "a" : undefined} onClick={() => setShaken((n) => (Math.floor(n / 5) + 1) * 5 + i)} aria-label="Shake this photo">
              <i style={{ backgroundPosition: `${i * 23}% ${(i * 31) % 100}%` }} />
            </button>
          ))}
    </div>
  );
}
