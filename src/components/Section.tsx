import type { ReactNode } from "react";
import type { SceneName } from "@/lib/stage/scenes";

type Props = { scene: SceneName; side: "left" | "right"; id?: string; wide?: boolean; children: ReactNode };

/** Satu perhentian scroll. `scene` menentukan sudut pandang kamera 3D, `side` menentukan sisi teksnya. */
export function Section({ scene, side, id, wide, children }: Props) {
  return (
    <section id={id} data-scene={scene} className="scene">
      <div data-panel={side} className={`panel ${side === "right" ? "panel-right" : ""} ${wide ? "panel-wide" : ""}`}>
        {children}
      </div>
    </section>
  );
}
