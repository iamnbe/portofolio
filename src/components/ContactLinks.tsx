"use client";

import { contact } from "@/content/site";
import { TOTAL } from "@/lib/bits";
import { useStore } from "@/lib/store";

export function ContactLinks() {
  const all = useStore((s) => s.found.length === TOTAL);
  const text = encodeURIComponent(all ? contact.secretMessage : contact.message);
  return (
    <>
      <div className="row">
        <a className="button solid" aria-label="Message me on WhatsApp" href={`https://wa.me/${contact.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer">
          <span className="long">Message me on </span>WhatsApp
        </a>
        <a className="button" aria-label="Send an email" href={`mailto:${contact.email}`}>
          <span className="long">Send an email</span>
          <span className="short">Email</span>
        </a>
      </div>
      <ul className="links">
        <li>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={`https://www.instagram.com/${contact.instagram}/`} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </li>
        {contact.github && (
          <li>
            <a href={contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        )}
        {contact.cv && (
          <li>
            <a href={contact.cv} download>
              Download CV
            </a>
          </li>
        )}
      </ul>
      {all && <p className="all-found">You found all 13 secrets. The WhatsApp message already says so.</p>}
    </>
  );
}
