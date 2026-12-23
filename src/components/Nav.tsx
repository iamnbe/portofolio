"use client";

import { useRef } from "react";
import { HomeLink } from "@/components/HomeLink";
import { contact, labels } from "@/content/site";

const links = [
  ["about", labels.nav.about],
  ["work", labels.nav.work],
  ["experience", labels.nav.experience],
  ["gallery", labels.nav.gallery],
  ["skills", labels.nav.skills],
  ["contact", labels.nav.contact],
];

export function Nav() {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  return (
    <header className="site-nav">
      <HomeLink to="top" className="mark" label={labels.home} onGo={close}>
        <b />
      </HomeLink>
      <details
        ref={menu}
        className="menu"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          close();
          menu.current?.querySelector("summary")?.focus();
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
        }}
      >
        <summary>{labels.menu}</summary>
        <nav aria-label="Main">
          {links.map(([id, text]) => (
            <HomeLink key={id} to={id} onGo={close}>
              {text}
            </HomeLink>
          ))}
        </nav>
      </details>
      <a className="nav-cta" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
        {labels.message}
      </a>
    </header>
  );
}
