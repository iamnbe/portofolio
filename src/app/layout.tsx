import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { FlightHud } from "@/components/FlightHud";
import { Hud } from "@/components/Hud";
import { Menu } from "@/components/Menu";
import { PlacePanel } from "@/components/PlacePanel";
import { PostcardSheet } from "@/components/PostcardSheet";
import { Stage } from "@/components/Stage";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// Ysabeau dan Ysabeau Office oleh Christian Thalmann, lisensi SIL Open Font License 1.1
const display = localFont({ src: "./fonts/ysabeau.woff2", weight: "1 1000", variable: "--font-ysabeau", display: "swap", adjustFontFallback: "Arial" });
const text = localFont({ src: "./fonts/ysabeau-office.woff2", weight: "1 1000", variable: "--font-office", display: "swap", adjustFontFallback: "Arial" });

export const viewport: Viewport = { themeColor: "#c9dedb", viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: site.title, description: site.description, siteName: site.name, locale: "en_US", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A small board of 25 plots with miniature buildings, seen at sunset" }] },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/og.jpg"] },
};

// Sebelum halaman digambar: suasana terang atau gelap mengikuti jam pengunjung, supaya layar pemuatnya tidak berkedip.
const early = `(function(d,h){if(h>=18||h<6)d.setAttribute("data-dark","");if(location.pathname==="/")d.setAttribute("data-home","")})(document.documentElement,new Date().getHours())`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} data-stage="loading" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
      </head>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Stage />
        <Hud />
        {children}
        <FlightHud />
        <PlacePanel />
        <PostcardSheet />
        <Menu />
        <noscript>
          <style>{".loader,.arrows{display:none}.panel,.hero h1,.hero-copy,.index-body,.about-body{opacity:1!important;filter:none!important}"}</style>
        </noscript>
      </body>
    </html>
  );
}
