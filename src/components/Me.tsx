"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Part } from "@/components/Part";
import { contact, me } from "@/content/site";
import { prefersStill } from "@/lib/go";
import { useStore } from "@/lib/store";
import { world } from "@/lib/world/current";

/** Videonya, untuk tampilan tanpa 3D. Diketuk untuk berhenti atau jalan lagi. */
function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    if (!prefersStill()) video.current?.play().catch(() => {});
  }, []);
  return (
    <button type="button" className="film" aria-label={`${paused ? "Play" : "Pause"} the video. ${me.film.alt}`} onClick={() => (video.current?.paused ? void video.current.play() : video.current?.pause())}>
      <video ref={video} src={`/me/${me.film.file}`} poster={`/me/${me.film.poster}`} width={540} height={720} muted loop playsInline preload="metadata" onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
    </button>
  );
}

/**
 * Siapa Nathan. Di 3D foto dan videonya tampil di papan reklame di belakang kota mini, dan gambar di sini
 * hanya untuk pembaca layar dan mesin pencari. Tanpa 3D, gambar inilah yang tampil.
 */
export function Me() {
  const flat = useStore((s) => s.stage === "off");
  const all = useStore((s) => s.sides.length === 3);
  const paused = useStore((s) => s.paused);
  return (
    <Part name="me" title="me-title">
      <div className="panel">
        <h2 id="me-title">{me.title}</h2>
        <p className="lead">
          {me.text}
          <span className="alive aside"> {me.aside}</span>
        </p>
        <div className="row">
          {contact.cv && (
            <a className="button solid" href={contact.cv} download>
              Download CV
            </a>
          )}
          <a className="button" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </div>
        {!flat && (
          <button type="button" className="hint" data-found={all || undefined} onClick={() => world.current?.turn()}>
            <i aria-hidden="true" />
            {all ? me.found : me.hint}
          </button>
        )}
      </div>
      <div className="prints">
        <Image src={`/me/${me.portrait.file}`} alt={me.portrait.alt} width={me.portrait.width} height={me.portrait.height} sizes={flat ? "(max-width: 860px) 92vw, 30vw" : "16px"} />
        <Image src={`/me/${me.seated.file}`} alt={me.seated.alt} width={me.seated.width} height={me.seated.height} sizes={flat ? "(max-width: 860px) 46vw, 24vw" : "16px"} />
        {flat ? <Film /> : <p>{me.film.alt}</p>}
        {!flat && (
          <button type="button" className="button" onClick={() => world.current?.film()}>
            {paused ? "Play the video" : "Pause the video"}
          </button>
        )}
      </div>
    </Part>
  );
}
