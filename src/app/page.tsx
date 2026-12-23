import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Film } from "@/components/Film";
import { ProjectCards } from "@/components/ProjectCards";
import { Reveal } from "@/components/Reveal";
import { SectionArrows } from "@/components/SectionArrows";
import { ShutterLink } from "@/components/ShutterLink";
import { about, career, contact, experience, gallery, labels, projects, skills, work } from "@/content/site";
import { coverUrl } from "@/lib/assets";

const covers = projects.flatMap((p) => coverUrl(p) ?? []);
const skillList = skills.groups.flatMap((group) => group.items.split(", "));

export default function Home() {
  return (
    <>
      <main id="content" tabIndex={-1}>
        <Film />

        <section id="about" data-section data-light className="light about">
          <h2>{about.title}</h2>
          <p>{about.body}</p>
        </section>

        <section id="work" data-section data-light className="light work">
          <Reveal>{work.title}</Reveal>
          <ProjectCards />
        </section>

        <section id="experience" data-section data-light className="light split">
          <Reveal>{experience.title}</Reveal>
          <div>
            {[...career].reverse().map((job, i) => (
              <details key={job.title} name="career" open={i === 0} className="row">
                <summary>
                  <b>{job.year}</b>
                  <h3>{job.title}</h3>
                  <i />
                </summary>
                <p className="font-semibold">{job.period}</p>
                <p>{job.body}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="gallery" data-section data-light className="light split">
          <Reveal>{gallery.title}</Reveal>
          <div>
            <p className="lead max-w-[36ch]">{gallery.body}</p>
            <Link href="/gallery" className="go mt-6">
              {labels.openGallery}
              <i>
                <Arrow />
              </i>
            </Link>
            {gallery.photos.length > 0 && (
              <div className="mt-8 grid grid-cols-3 gap-3">
                {gallery.photos.slice(0, 3).map((photo) => (
                  <Image key={photo.file} src={`/gallery/${photo.file}`} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 760px) 30vw, 260px" className="aspect-square rounded-xl object-cover" />
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="skills" data-section data-light className="light skills">
          <h2 className="sr-only">{skills.title}</h2>
          <div className="marquee" aria-hidden="true">
            <div>
              {[0, 1].map((copy) => (
                <p key={copy}>
                  {skillList.map((skill, i) => (
                    <span key={skill}>
                      {skill}
                      {covers.length > 0 && i % 2 === 0 ? (
                        <Image src={covers[(i / 2) % covers.length]} alt="" width={240} height={144} sizes="140px" />
                      ) : (
                        ","
                      )}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>
          <div className="skill-groups">
            {skills.groups.map((group) => (
              <div key={group.name}>
                <h3>{group.name}</h3>
                <p>{group.items}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" data-section className="contact">
          <div id="contact-stage" className="film-box">
            <div className="shade" />
          </div>
          <div className="contact-copy">
            <Reveal>{contact.title}</Reveal>
            <p className="lead">{contact.body}</p>
            <ShutterLink href={`https://wa.me/${contact.whatsapp}`}>{labels.whatsapp}</ShutterLink>
            <ul>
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
        </section>
      </main>
      <SectionArrows />
    </>
  );
}
