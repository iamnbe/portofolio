import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CloseProject } from "@/components/ProjectLink";
import { labels, projects, site } from "@/content/site";
import { coverUrl, shotSize, shotUrl } from "@/lib/assets";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.title}, ${site.name}`;
  const images = [coverUrl(project) ?? "/og.jpg"];
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", url: `/projects/${slug}`, title, description: project.summary, siteName: site.name, images },
    twitter: { card: "summary_large_image", title, description: project.summary, images },
  };
}

function Fact({ label, text }: { label: string; text: string | null }) {
  return (
    <div>
      <h2 className="fact-label">{label}</h2>
      {text ? <p className="mt-2">{text}</p> : <p className="to-be-added mt-2">{labels.toBeAdded}</p>}
    </div>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const [cover, ...rest] = project.shots;
  const wide = rest.filter((s) => s.shape === "wide");
  const phone = rest.filter((s) => s.shape === "phone");

  return (
    <main id="content" tabIndex={-1} className="dark-page">
      <div className="page-width">
        <CloseProject slug={project.slug} cover={coverUrl(project)} className="chip back-link">
          {labels.back}
        </CloseProject>

        <div data-cover className="cover">
          {cover ? (
            <Image src={shotUrl(project, cover)} alt={cover.alt} fill preload sizes="(max-width: 1240px) 92vw, 1160px" className="object-cover object-top" />
          ) : (
            <p className="to-be-added">{labels.noScreens}</p>
          )}
        </div>

        <header className="mt-10 grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-end">
          <h1 className="section-title project-title">{project.title}</h1>
          <p className="lead">{project.summary}</p>
        </header>

        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-x-16">
          <Fact label={labels.problem} text={project.problem} />
          <Fact label={labels.role} text={project.role} />
          <Fact label={labels.solution} text={project.solution} />
          <Fact label={labels.result} text={project.result} />
        </div>

        <p className="mt-10">
          <span className="fact-label">{labels.tech}</span> {project.tech.join(", ")}
          {project.year && `, ${project.year}`}
        </p>
        {project.link && (
          <a href={project.link} target="_blank" rel="noopener noreferrer" className="button mt-6">
            {labels.visitSite}
          </a>
        )}

        {rest.length > 0 && (
          <div className="mt-16 grid gap-6">
            {wide.map((shot) => (
              <Image key={shot.file} src={shotUrl(project, shot)} alt={shot.alt} {...shotSize.wide} sizes="(max-width: 1240px) 92vw, 1160px" className="shot" />
            ))}
            {phone.length > 0 && (
              <div className="flex flex-wrap justify-center gap-6">
                {phone.map((shot) => (
                  <Image key={shot.file} src={shotUrl(project, shot)} alt={shot.alt} {...shotSize.phone} sizes="(max-width: 700px) 42vw, 320px" className="shot w-[min(42vw,320px)]" />
                ))}
              </div>
            )}
          </div>
        )}
        {project.note && <p className="small mt-6">{project.note}</p>}

        <Link href={`/projects/${next.slug}`} className="next-project">
          <span className="small">{labels.nextProject}</span>
          <span className="section-title">{next.title}</span>
        </Link>
      </div>
    </main>
  );
}
