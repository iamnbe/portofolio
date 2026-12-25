import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icons";
import { type Project, projects, type Shot, site } from "@/content/site";
import { listed } from "@/lib/bits";

type Props = { params: Promise<{ slug: string }> };

const url = (p: Project, s: Shot) => `/projects/${p.slug}/${s.file}`;
const size = { wide: { width: 1600, height: 960 }, phone: { width: 780, height: 1688 } };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((q) => q.slug === slug);
  if (!p) return {};
  const title = `${p.title}, ${site.name}`;
  const images = [p.shots[0] ? url(p, p.shots[0]) : "/og.jpg"];
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", url: `/projects/${slug}`, title, description: p.summary, siteName: site.name, images },
    twitter: { card: "summary_large_image", title, description: p.summary, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const [cover, ...rest] = p.shots;
  const facts = [
    ["The problem", p.problem],
    ["What it does", p.solution],
    ["My part", p.role],
    ["The result", p.result],
    ["Built with", listed(p.tech)],
    ["Year", p.year],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <main id="content" tabIndex={-1} className="page">
      <Link href="/#projects" className="back">
        <Icon name="prev" size={18} />
        Back to the board
      </Link>
      <header className="project-head">
        <h1>{p.title}</h1>
        <div>
          <p className="lead">{p.summary}</p>
          {p.link && (
            <p className="row" style={{ marginTop: 20 }}>
              <a className="button solid" href={p.link} target="_blank" rel="noopener noreferrer">
                Visit the site
              </a>
            </p>
          )}
        </div>
      </header>

      {cover ? (
        <div className="frame cover">
          <Image src={url(p, cover)} alt={cover.alt} {...size[cover.shape]} preload sizes="(max-width: 1320px) 94vw, 1240px" />
        </div>
      ) : (
        <figure className="empty-shot">
          {p.art && <Image src={`/places/${p.art}.webp`} alt="" width={900} height={760} preload sizes="(max-width: 860px) 90vw, 620px" />}
          <figcaption>{p.art ? "The place on the board where this was built. Screenshots will be added here." : "Screenshots will be added here."}</figcaption>
        </figure>
      )}

      <dl className="facts">
        {facts.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>

      {rest.length > 0 && (
        <div className="shots">
          {[...rest].sort((a, b) => Number(a.shape === "phone") - Number(b.shape === "phone")).map((s) => (
            <div key={s.file} className={`frame ${s.shape}`}>
              <Image src={url(p, s)} alt={s.alt} {...size[s.shape]} sizes={s.shape === "wide" ? "(max-width: 1320px) 94vw, 1240px" : "(max-width: 860px) 46vw, 400px"} />
            </div>
          ))}
        </div>
      )}
      {p.note && <p style={{ marginTop: 20, color: "var(--soft)" }}>{p.note}</p>}

      <Link href={`/projects/${next.slug}`} className="next-project">
        Next project
        <b>{next.title}</b>
      </Link>
    </main>
  );
}
