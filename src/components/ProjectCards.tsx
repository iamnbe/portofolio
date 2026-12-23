"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/Arrow";
import { OpenProject } from "@/components/ProjectLink";
import { labels, projects } from "@/content/site";
import { coverUrl } from "@/lib/assets";
import { prefersStill } from "@/lib/scroll";

/** Proyek yang sudah punya gambar tampil lebih dulu. */
const cards = [...projects].sort((a, b) => Number(!a.shots.length) - Number(!b.shots.length));

/** Deretan kartu proyek yang bisa digeser dengan jari, trackpad, tombol, atau panah keyboard. */
export function ProjectCards() {
  const row = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);

  const middle = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2 - row.current!.clientWidth / 2;
  const go = (i: number) => {
    const card = row.current?.children[i] as HTMLElement | undefined;
    if (card) row.current!.scrollTo({ left: middle(card), behavior: prefersStill() ? "auto" : "smooth" });
  };

  useEffect(() => {
    const element = row.current!;
    const update = () => {
      const distance = [...element.children].map((card) => Math.abs(middle(card as HTMLElement) - element.scrollLeft));
      setNow(distance.indexOf(Math.min(...distance)));
    };
    element.addEventListener("scroll", update, { passive: true });
    return () => element.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <div
        ref={row}
        className="cards"
        role="region"
        aria-label={labels.nav.work}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
          e.preventDefault();
          go(now + (e.key === "ArrowRight" ? 1 : -1));
        }}
      >
        {cards.map((project, i) => (
          <article key={project.slug} id={project.slug} className={`card ${i === now ? "now" : ""}`}>
            <div className="card-picture" data-picture>
              {project.shots[0] ? (
                <Image src={coverUrl(project)!} alt={project.shots[0].alt} fill sizes="(max-width: 760px) 94vw, 580px" className="object-cover object-left-top" />
              ) : (
                <p className="to-be-added">{labels.noScreens}</p>
              )}
            </div>
            <div className="card-facts">
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <dl>
                <div>
                  <dt>{labels.role}</dt>
                  <dd>{project.role ?? labels.toBeAdded}</dd>
                </div>
                <div>
                  <dt>{labels.year}</dt>
                  <dd>{project.year ?? labels.toBeAdded}</dd>
                </div>
                <div>
                  <dt>{labels.tech}</dt>
                  <dd>{project.tech.slice(0, 4).join(", ")}</dd>
                </div>
              </dl>
              <OpenProject slug={project.slug} cover={coverUrl(project)} from="card" className="go">
                {labels.viewProject}
                <span className="sr-only">: {project.title}</span>
                <i>
                  <Arrow />
                </i>
              </OpenProject>
            </div>
          </article>
        ))}
      </div>
      <div className="card-arrows">
        <button type="button" className="rotate-180" aria-label={labels.previousProject} onClick={() => go(now - 1)}>
          <Arrow />
        </button>
        <span aria-live="polite">
          {now + 1} / {cards.length}
        </span>
        <button type="button" aria-label={labels.nextProject} onClick={() => go(now + 1)}>
          <Arrow />
        </button>
      </div>
    </>
  );
}
