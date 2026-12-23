import Link from "next/link";
import { labels, projects } from "@/content/site";

export function Nav() {
  return (
    <nav aria-label="Main" className="site-nav">
      <Link href={`/#${projects[0].slug}`}>{labels.nav.work}</Link>
      <Link href="/#about">{labels.nav.about}</Link>
      <Link href="/#contact">{labels.nav.contact}</Link>
    </nav>
  );
}
