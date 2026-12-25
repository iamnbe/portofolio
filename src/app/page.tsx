import Image from "next/image";
import Link from "next/link";
import { Arrows } from "@/components/Arrows";
import { ContactLinks } from "@/components/ContactLinks";
import { DeckPanel } from "@/components/DeckPanel";
import { FlyButton } from "@/components/FlyButton";
import { Hero } from "@/components/Hero";
import { Mark } from "@/components/Mark";
import { Me } from "@/components/Me";
import { Part } from "@/components/Part";
import { Parts } from "@/components/Parts";
import { PlaceIndex } from "@/components/PlaceIndex";
import { Polaroids } from "@/components/Polaroids";
import { Stops } from "@/components/Stops";
import { contact, gallery, me, places, site, skills } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** Dibaca mesin pencari, tidak tampil di halaman. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: siteUrl,
  image: `${siteUrl}/me/${me.portrait.file}`,
  jobTitle: places[0].role,
  worksFor: { "@type": "Organization", name: places[0].full ?? places[0].org },
  alumniOf: { "@type": "CollegeOrUniversity", name: places[places.length - 1].org },
  address: { "@type": "PostalAddress", addressLocality: "Tangerang", addressCountry: "ID" },
  sameAs: [contact.linkedin, `https://www.instagram.com/${contact.instagram}/`, contact.github].filter(Boolean),
};

export default function Home() {
  return (
    <main id="content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <Me />
      <DeckPanel />

      <Part name="route" title="route-title">
        <div className="panel">
          <h2 id="route-title">The plot so far</h2>
          <p className="lead">
            Thirteen places since 2022, newest first: the job I have now, an internship, part-time work, and campus events.<span className="alive"> Keep scrolling, or use the arrows, and the plane takes you there.</span>
          </p>
          <p className="lead alive">Every place hides one secret. The small people know most of them.</p>
        </div>
      </Part>
      <Stops />

      <Part name="reveal" title="reveal-title">
        <div className="panel">
          <h2 id="reveal-title">Plot twist</h2>
          <p className="lead">From the ground, these are {places.length} jobs that have little to do with each other. From up here, they are one letter.</p>
          <div className="row">
            <FlyButton />
          </div>
        </div>
        <Mark className="letter" />
      </Part>

      <PlaceIndex />

      <Part name="about" title="about-title" flow>
        <div className="about-body">
          <h2 id="about-title">What I work with</h2>
          <dl className="skills">
            {skills.map((group) => (
              <div key={group.name}>
                <dt>{group.name}</dt>
                <dd>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <div className="photo-part">
            <h2>Photos and film</h2>
            <p className="lead">{gallery.photos.length > 0 ? "A selection of my photography and cinematography." : "Still developing. Shake one if you are impatient."}</p>
            <Polaroids />
            {(gallery.photos.length > 5 || gallery.films.length > 0) && (
              <p className="row" style={{ marginTop: 34 }}>
                <Link className="button" href="/gallery">
                  See all photos and films
                </Link>
              </p>
            )}
          </div>
        </div>
      </Part>

      <Part name="contact" title="contact-title">
        <div className="panel">
          <h2 id="contact-title">Plot 14 is open. Your move.</h2>
          <p className="lead">Twelve plots on this board are still empty. If one of them could be yours, tell me about the role or the project. WhatsApp is the fastest way to reach me.</p>
          <ContactLinks />
          <p className="foot">{site.name}, Tangerang, Indonesia</p>
        </div>
        <Image className="still" src="/places/14.webp" alt="" width={900} height={760} sizes="(max-width: 860px) 100vw, 54vw" />
      </Part>
      <Arrows />
      <Parts />
    </main>
  );
}
