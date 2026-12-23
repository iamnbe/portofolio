import Link from "next/link";
import { OpenProject } from "@/components/ProjectLink";
import { Section } from "@/components/Section";
import { ShutterLink } from "@/components/ShutterLink";
import { Typed } from "@/components/Typed";
import { about, career, contact, gallery, hero, labels, projects, site, skills } from "@/content/site";
import { coverUrl } from "@/lib/assets";
import type { SceneName } from "@/lib/stage/scenes";

/** Sisi teks bergantian supaya panel dan kamera 3D selalu bertukar tempat. */
const sideOf = (index: number) => (index % 2 === 0 ? "left" : "right");

export default function Home() {
  return (
    <main id="content" tabIndex={-1} className="home">
      <Section scene="hero" side="left" wide>
        <h1 className="hero-title">{site.name}</h1>
        <p className="glass hero-intro">
          <Typed text={hero.intro} />
        </p>
      </Section>

      <Section scene="about" side="right" id="about">
        <div className="glass">
          <h2 className="section-title">{about.title}</h2>
          <p className="mt-4">
            <Typed text={about.body} />
          </p>
        </div>
      </Section>

      {projects.map((project, i) => (
        <Section key={project.slug} id={project.slug} scene={`project-${i + 1}` as SceneName} side={sideOf(i)}>
          <article className="glass">
            <h2 className="section-title">{project.title}</h2>
            <p className="mt-4">
              <Typed text={project.summary} />
            </p>
            <p className="small mt-3">{project.tech.slice(0, 4).join(", ")}</p>
            <OpenProject slug={project.slug} cover={coverUrl(project)} className="button mt-6">
              {labels.viewProject}
              <span className="sr-only">: {project.title}</span>
            </OpenProject>
          </article>
        </Section>
      ))}

      <Section scene="gallery" side="left" id="gallery">
        <div className="glass">
          <h2 className="section-title">{gallery.title}</h2>
          <p className="mt-4">
            <Typed text={gallery.body} />
          </p>
          <Link href="/gallery" className="button mt-6">
            {labels.openGallery}
          </Link>
        </div>
      </Section>

      {career.map((job, i) => (
        <Section key={job.title} scene={`career-${i + 1}` as SceneName} side={sideOf(i + 1)} id={i === 0 ? "experience" : undefined}>
          <div className="glass">
            <h2 className="section-title section-title-small">{job.title}</h2>
            <p className="small mt-3">{job.period}</p>
            <p className="mt-3">
              <Typed text={job.body} />
            </p>
          </div>
        </Section>
      ))}

      <Section scene="skills" side="right" id="skills">
        <div className="glass">
          <h2 className="section-title section-title-small">{skills.title}</h2>
          <dl className="mt-5 grid gap-3">
            {skills.groups.map((group) => (
              <div key={group.name}>
                <dt className="font-semibold">{group.name}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section scene="contact" side="left" id="contact">
        <div className="glass">
          <h2 className="section-title">{contact.title}</h2>
          <p className="mt-4">
            <Typed text={contact.body} />
          </p>
          <div className="mt-6">
            <ShutterLink href={`https://wa.me/${contact.whatsapp}`}>{labels.whatsapp}</ShutterLink>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6">
            <li>
              <a href={`https://www.instagram.com/${contact.instagram}/`} target="_blank" rel="noopener noreferrer" className="text-link">
                Instagram
              </a>
            </li>
            <li>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-link">
                LinkedIn
              </a>
            </li>
            {contact.cv && (
              <li>
                <a href={contact.cv} download className="text-link">
                  {labels.downloadCv}
                </a>
              </li>
            )}
          </ul>
        </div>
      </Section>
    </main>
  );
}
