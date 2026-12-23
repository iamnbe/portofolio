import Link from "next/link";
import { labels } from "@/content/site";

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="dark-page">
      <div className="page-width">
        <h1 className="section-title mt-24">{labels.notFound}</h1>
        <Link href="/" className="button mt-8">
          {labels.back}
        </Link>
      </div>
    </main>
  );
}
