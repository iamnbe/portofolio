import { Section } from "@/components/Section";
import { Stage } from "@/components/Stage";
import { Typed } from "@/components/Typed";
import { about, hero, labels, site } from "@/content/site";

export default function Home() {
  return (
    <>
      <a href="#content" className="skip-link">
        {labels.skip}
      </a>
      <Stage wipe={labels.wipe} fog={labels.fog} />
      <main id="content" tabIndex={-1}>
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
      </main>
    </>
  );
}
