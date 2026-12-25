"use client";

import { useEffect, useState } from "react";
import { Go } from "@/components/Go";
import { hero, site } from "@/content/site";
import { clockText } from "@/lib/go";
import { useStore } from "@/lib/store";

export function Hero() {
  const manual = useStore((s) => s.manual);
  const on = useStore((s) => s.stage === "off" || s.section === "hero");
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => { const d = new Date(); setTime(clockText(d.getHours() + d.getMinutes() / 60)); };
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);
  const [first, last] = site.name.split(" ");
  return (
    <section className="hero" data-part="hero" id="top" data-on={on || undefined}>
      <h1>
        <span>{first}</span> <span>{last}</span>
      </h1>
      <div className="hero-copy">
        <p className="tagline">{hero.tagline}</p>
        <p>{hero.intro}</p>
        <div className="row">
          <Go to="deck" className="button solid">
            See the projects
          </Go>
          <Go to="route" className="button">
            Fly the route
          </Go>
        </div>
        <p className="hint-line alive" suppressHydrationWarning>
          {time && !manual ? `It is ${time} where you are, so the board is lit to match. Tap it, or drag the sun.` : "Tap the board, or drag the sun."}
        </p>
      </div>
    </section>
  );
}
