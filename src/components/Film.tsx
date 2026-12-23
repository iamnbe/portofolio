"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/Arrow";
import { HomeLink } from "@/components/HomeLink";
import { OpenProject } from "@/components/ProjectLink";
import { Typed } from "@/components/Typed";
import { film, hero, labels, projects, site } from "@/content/site";
import { coverUrl, smallUrl, wideUrls } from "@/lib/assets";
import { glideToScene } from "@/lib/scroll";
import { stage } from "@/lib/stage/current";
import { canRender3D } from "@/lib/stage/support";

const featured = film.projects.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
const LAST = featured.length + 1;
const [firstName, ...otherNames] = site.name.split(" ");

/** Paling banyak 14 tampilan proyek yang melayang, diambil bergantian dari tiap proyek. */
function orbitUrls() {
  const all = projects.map(wideUrls);
  const longest = Math.max(...all.map((urls) => urls.length));
  return Array.from({ length: longest }, (_, i) => all.flatMap((urls) => urls[i] ?? [])).flat().slice(0, 14).map(smallUrl);
}

/**
 * Film pembuka: karakter dengan kameranya, lalu proyek pilihan di layar kamera, lalu masuk ke layarnya.
 * Teksnya sudah ada di HTML, 3D dimuat menyusul. Tanpa kartu grafis yang memadai, hanya adegan pertama
 * yang tampil sebagai gambar diam, dan semua proyek tetap ada di bagian kartu.
 */
export function Film() {
  const box = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const show = async () => {
      if (!stage.current) {
        if (root.classList.contains("stage-off") || !canRender3D()) return root.classList.add("stage-off");
        const { createStage } = await import("@/lib/stage/engine");
        if (cancelled) return;
        const made = await createStage(
          Object.assign(document.createElement("canvas"), { className: "stage", ariaHidden: "true" }),
          featured.map((p) => {
            const [first, ...rest] = wideUrls(p);
            return { title: p.title, note: labels.noScreens, cover: first ?? null, side: (rest.length > 2 || !first ? rest : [...rest, first]).map(smallUrl) };
          }),
          orbitUrls(),
          (part) => loader.current?.style.setProperty("--part", String(part)),
        );
        if (!made) return root.classList.add("stage-off");
        stage.current ??= made;
      }
      const end = document.getElementById("contact-stage");
      if (!cancelled && end) stage.current.mount({ film: box.current!, end, flash: flash.current!, onScene: setScene });
    };
    show().catch((error) => {
      console.error(error);
      root.classList.add("stage-off");
    });
    return () => {
      cancelled = true;
      stage.current?.unmount();
    };
  }, []);

  /** Teks tiap adegan. Yang tidak tampil tidak bisa difokus atau dibaca. */
  const copy = (visible: boolean, className: string) => ({ className: `copy ${className} ${visible ? "on" : ""}`, inert: !visible });

  return (
    <section className="film" data-last={LAST} style={{ "--scenes": LAST } as React.CSSProperties} aria-label={site.name}>
      <div className="pin" data-pin>
        <div ref={box} className="film-box">
          <div className="shade" />
          <div ref={flash} className="flash" />

          <div {...copy(scene === 0, "intro")}>
            <p>
              <Typed text={hero.intro} />
            </p>
          </div>
          <div {...copy(scene === 0, "wordmark")}>
            <h1>
              {firstName}
              <span className="sr-only"> {otherNames.join(" ")}</span>
            </h1>
            <HomeLink to="work" className="go">
              {labels.seeWork}
              <i>
                <Arrow />
              </i>
            </HomeLink>
          </div>

          <div {...copy(scene > 0 && scene < LAST, "pills")}>
            {featured.map((p, i) => (
              <button key={p.slug} type="button" aria-current={scene === i + 1} onClick={() => glideToScene(i + 1)}>
                {p.title}
              </button>
            ))}
          </div>
          {featured.map((p, i) => (
            <div key={p.slug} {...copy(scene === i + 1, "step")}>
              <h2>{p.title}</h2>
              <p>
                <Typed text={p.summary} />
              </p>
              <OpenProject slug={p.slug} cover={coverUrl(p)} from="camera" className="go">
                {labels.viewProject}
                <span className="sr-only">: {p.title}</span>
                <i>
                  <Arrow />
                </i>
              </OpenProject>
            </div>
          ))}

          <div {...copy(scene === LAST, "closing")}>
            <p>{film.closing}</p>
            <HomeLink to="work" className="go">
              {labels.allProjects}
              <i>
                <Arrow />
              </i>
            </HomeLink>
          </div>

          <div className="ticks" role="group" aria-label={labels.scenes}>
            {[labels.start, ...featured.map((p) => p.title), labels.allProjects].map((label, i) => (
              <button key={label} type="button" aria-label={label} aria-current={scene === i} onClick={() => glideToScene(i)} />
            ))}
          </div>
        </div>
      </div>

      <div ref={loader} className="loader" aria-hidden="true">
        <p>
          {firstName}
          <br />
          {otherNames.join(" ")}
        </p>
        <div className="dial">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" />
            <circle className="run" cx="50" cy="50" r="46" pathLength="1" />
          </svg>
          <b />
        </div>
      </div>
    </section>
  );
}
