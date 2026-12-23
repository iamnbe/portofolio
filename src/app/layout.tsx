import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Stage } from "@/components/Stage";
import { labels, site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const display = Familjen_Grotesk({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-familjen", display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-hanken", display: "swap" });

export const viewport: Viewport = { themeColor: "#d6d7d8" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: site.title,
    description: site.description,
    siteName: site.name,
    locale: "en_US",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/og.jpg"] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`light-scene ${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <a href="#content" className="skip-link">
          {labels.skip}
        </a>
        <Nav />
        <Stage />
        {children}
      </body>
    </html>
  );
}
