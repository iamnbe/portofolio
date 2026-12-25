import { CanvasTexture, Color, Group, MathUtils, type Object3D, type Texture, Vector3 } from "three";
import { draw, makeBeams, makeFlash, makeRings, makeSparks, makeSteam, MAGENTA, sheet } from "./fx";
import type { Plot } from "./model";
import type { People } from "./people";

type Tools = { rings: ReturnType<typeof makeRings>; sparks: ReturnType<typeof makeSparks>; flash: ReturnType<typeof makeFlash>; people: People };
/** `near` 0 sampai 1: seberapa dekat perhatian ke petak ini. `lamp` 0 siang, 1 malam. */
type Actor = { tick: (t: number, dt: number, near: number, lamp: number) => void; poke?: (t: number) => void };

const damp = (now: number, want: number, rate: number, dt: number) => now + (want - now) * (1 - Math.exp(-rate * dt));
const pulse = (t: number, start: number, life: number) => MathUtils.clamp((t - start) / life, 0, 1);
const bump = (n: number) => Math.sin(MathUtils.clamp(n, 0, 1) * Math.PI);

/** Bagian yang bergerak di tiap petak, dan apa yang terjadi kalau petaknya diketuk. */
export function makeActors(plots: Map<string, Plot>, tools: Tools, screens: Texture[], font: string) {
  const { rings, sparks, flash, people } = tools;
  const v = new Vector3();
  const actors: Record<string, Actor> = {};
  const add = (id: string, make: (p: Plot, n: Record<string, Object3D>, at: (name: string, i?: number) => Vector3) => Actor) => {
    const p = plots.get(id);
    if (!p) return;
    // Titik bernama di dunia, ikut kalau petaknya terangkat
    const at = (name: string, i = 0) => v.set(...p.marks[name][i]).applyMatrix4(p.content.matrixWorld).clone();
    actors[id] = make(p, p.nodes, at);
  };

  add("p13", (_, n, at) => {
    let hit = -9;
    let last = 0;
    const base = n.pin.position.y;
    const bars = [0, 1, 2, 3, 4].map((i) => n[`bar${i}`]);
    const goal = bars.map(() => 1);
    return {
      tick(t, dt, near) {
        const l = pulse(t, hit, 1);
        n.pin.position.y = base + Math.sin(t * 1.6) * 0.12 + (l < 1 ? Math.abs(Math.cos(l * Math.PI * 1.5)) * (1 - l) * 3 : 0);
        n.pin.rotation.y = t * 0.7;
        bars.forEach((b, i) => (b.scale.y = damp(b.scale.y, near > 0.4 ? goal[i] * (1 + Math.sin(t * 1.3 + i) * 0.04) : 0.35, 3 - i * 0.3, dt)));
        if (near > 0.3 && t - last > 2.6) { last = t; for (let i = 0; i < 3; i++) rings.burst(at("pulse").setY(at("pulse").y + 0.03), 4.4, 2.8, { delay: i * 0.45 }); }
      },
      poke(t) {
        hit = t;
        goal.forEach((_, i) => (goal[i] = 0.5 + Math.random() * 1.1));
        for (let i = 0; i < 5; i++) { rings.burst(at("pad", i), 1.1, 1.3, { delay: i * 0.12 }); sparks.burst(at("pad", i), [MAGENTA, "#cfa659", "#8fbecd"], 8, 3, { size: 0.12, life: 0.9 }); }
      },
    };
  });

  add("p12", (p, n, at) => {
    let hit = -9;
    let swing = -0.55;
    const base = n.stamp.position.clone();
    const mark = sheet(1.5, 0.86, draw(512, 294, (c, w, h) => {
      c.strokeStyle = c.fillStyle = MAGENTA;
      c.lineWidth = 16;
      c.beginPath();
      c.roundRect(16, 16, w - 32, h - 32, 26);
      c.stroke();
      c.font = `700 104px ${font}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("Approved", w / 2, h / 2 + 6);
    }));
    mark.rotation.set(-Math.PI / 2, 0, 0.08);
    mark.position.set(p.marks.stamp[0][0], 0.045, p.marks.stamp[0][2]);
    p.content.add(mark);
    return {
      tick(t, dt, near) {
        swing = damp(swing, -0.62 + Math.sin(t * 0.32) * 0.5, 2, dt);
        n.crane.rotation.y = swing;
        const l = pulse(t, hit, 1.7);
        // Naik, menghantam, lalu bergeser supaya tulisannya terbaca
        const up = l < 0.35 ? Math.sin((l / 0.35) * Math.PI * 0.5) * 1.5 : l < 0.45 ? (1 - (l - 0.35) / 0.1) * 1.5 : bump((l - 0.45) / 0.55) * 1.2;
        const aside = l < 1 ? MathUtils.smoothstep(l, 0.55, 0.95) : hit > 0 ? 1 : 0;
        n.stamp.position.set(base.x - aside * 1.55, base.y + (l < 1 ? up : 0), base.z + aside * 0.2);
        mark.visible = hit > 0 && t - hit > 0.7;
        if (near < 0.05 && hit > 0 && t - hit > 6) hit = -9;
      },
      poke(t) { hit = t; setTimeout(() => { sparks.burst(at("stamp"), ["#e3cfa6", "#ffffff"], 18, 3.2, { size: 0.12, life: 0.7 }); people.jump("p12"); }, 700); },
    };
  });

  add("p11", (p) => {
    const steam = makeSteam();
    const spot = p.marks.coffee[0];
    steam.group.position.set(...spot);
    p.content.add(steam.group);
    // Seni latte: huruf N dari titik-titik susu
    const art = sheet(3.1, 3.1, draw(512, 512, (c) => {
      c.fillStyle = "#f3e2c6";
      ["10001", "11001", "10101", "10011", "10001"].forEach((row, y) => [...row].forEach((b, x) => { if (b === "0") return; c.beginPath(); c.arc(112 + x * 72, 112 + y * 72, 31, 0, 7); c.fill(); }));
      c.strokeStyle = "rgba(243,226,198,.5)";
      c.lineWidth = 12;
      c.beginPath();
      c.arc(256, 256, 238, 0, 7);
      c.stroke();
    }));
    art.rotation.x = -Math.PI / 2;
    art.position.set(spot[0], spot[1] + 0.012, spot[2]);
    p.content.add(art);
    let on = false;
    let shown = 0;
    return {
      tick(t, dt, near) {
        steam.update(t, 0.25 + near * 0.75);
        shown = damp(shown, on ? 1 : 0, 2.2, dt);
        art.visible = shown > 0.01;
        art.scale.setScalar(0.2 + shown * 0.8);
        art.rotation.z = (1 - shown) * 4;
        art.material.opacity = shown;
      },
      poke() { on = !on; },
    };
  });

  add("p10", (p, n, at) => {
    let hit = -9;
    const dice = [n.die1, n.die2].map((d) => ({ d, home: d.position.clone(), from: d.quaternion.clone(), to: d.quaternion.clone(), spin: 0 }));
    return {
      tick(t) {
        const l = pulse(t, hit, 1.5);
        if (l >= 1) return;
        dice.forEach(({ d, home, spin }, i) => {
          const k = 1 - (1 - l) ** 2.4;
          const h = Math.abs(Math.sin(l * Math.PI * 2.4)) * (1 - l) ** 1.3 * 3.6;
          d.position.set(home.x + Math.sin(l * Math.PI) * (i ? -0.7 : 0.5), home.y + h, home.z + Math.sin(l * Math.PI) * (i ? 0.6 : -0.6));
          d.rotation.set(k * spin * Math.PI * 0.5, k * Math.PI * (i ? -1 : 1), k * (spin + 2) * Math.PI * 0.5);
        });
      },
      poke(t) {
        hit = t;
        for (const x of dice) x.spin = 6 + Math.floor(Math.random() * 4);
        people.jump("p10");
        for (let i = 0; i < p.marks.hex.length; i++) rings.burst(at("hex", i), 0.9, 0.9, { delay: 0.9 + i * 0.05, color: "#ffffff" });
      },
    };
  });

  add("p9", (p, n) => {
    const spot = p.marks.screen[0];
    const screen = sheet(6.16, 3.7, screens[0] ?? null);
    screen.position.set(...spot);
    p.content.add(screen);
    let show = 0;
    let press = -9;
    let turned = 0;
    const next = (t: number) => { show = (show + 1) % Math.max(1, screens.length); screen.material.map = screens[show]; press = t; turned = t; };
    return {
      tick(t, _dt, near, lamp) {
        if (near > 0.4 && t - turned > 3.6) next(t);
        n.enter.position.y = 0.24 - bump(pulse(t, press, 0.28)) * 0.16;
        const b = 0.86 + lamp * 0.14;
        screen.material.color.setRGB(b, b, b);
      },
      poke(t) { next(t); people.jump("p9"); },
    };
  });

  add("p8", (_, n, at) => {
    let hit = -9;
    return {
      tick(t, _dt, near) {
        const l = pulse(t, hit, 0.9);
        n.finder.scale.setScalar(1 + Math.sin(t * 1.4) * 0.018 * near + (l < 0.5 ? (0.5 - l) * 0.24 : 0) * (l < 1 ? 1 : 0));
        n.finder.visible = near > 0.05;
      },
      poke(t) { hit = t; setTimeout(() => { flash.fire(at("flash")); people.jump("p8"); }, 420); },
    };
  });

  add("p7", (_, n, at) => {
    let hit = -9;
    let clapAt = 0;
    const base = n.shutter.position.y;
    return {
      tick(t, _dt, near) {
        n.shutter.position.y = base - bump(pulse(t, hit, 0.35)) * 0.13;
        if (near > 0.5 && t - clapAt > 4.5) clapAt = t;
        n.clap.rotation.z = 0.42 * (1 - Math.min(1, Math.max(0, 1 - Math.abs(t - clapAt - 0.35) / 0.16)));
      },
      poke(t) { hit = t; setTimeout(() => flash.fire(at("flash")), 160); },
    };
  });

  add("p6", (_, n, at) => {
    let show = 0;
    let next = 0;
    const tints = [["#ffd27a", "#fff3d1"], ["#ff8fb7", "#ffd6e5"], ["#9fdcf0", "#ffffff"], ["#c02a69", "#ffc27a"]];
    return {
      tick(t, dt, near, lamp) {
        n.fish.rotation.y = t * 0.45;
        n.fish.rotation.z = Math.sin(t * 1.8) * 0.06;
        n.balloons.rotation.z = Math.sin(t * 0.9) * 0.07;
        n.balloons.rotation.x = Math.sin(t * 0.7 + 1) * 0.05;
        show = Math.max(0, show - dt);
        if (t > next && (show > 0 || (near > 0.6 && lamp > 0.5))) {
          next = t + (show > 0 ? 0.26 : 1.5) + Math.random() * 0.5;
          const p = at("sky");
          sparks.burst(p.add(v.set((Math.random() - 0.5) * 10, Math.random() * 3, -Math.random() * 4)), tints[Math.floor(Math.random() * 4)], 46, 6, { size: 0.2, life: 1.7, gravity: 2.2, drag: 1.9 });
        }
      },
      poke() { show = 3.2; people.jump("p6"); },
    };
  });

  add("p5", (p) => {
    const beams = makeBeams(p.marks.beam);
    p.content.add(beams.group);
    let wild = 0;
    return {
      tick(t, dt, near, lamp) { wild = Math.max(0, wild - dt * 0.28); beams.update(t, lamp * (0.35 + near * 0.65), wild); },
      poke() { wild = 1; people.jump("p5"); },
    };
  });

  add("p4", (_, n) => {
    let open = 0;
    let held = -9;
    return {
      tick(t, dt, near) {
        const want = t - held < 5 ? 1 : near > 0.3 && Math.sin(t * 0.55) > 0.35 ? 1 : 0;
        open = damp(open, want, 3, dt);
        n.arm.rotation.z = open * 1.25;
      },
      poke(t) { held = t; people.jump("p4"); },
    };
  });

  add("p3", (_, _n, at) => {
    let last = 0;
    return {
      tick(t, _dt, near) { if (near > 0.5 && t - last > 5) { last = t; rings.burst(at("lantern").setY(at("lantern").y - 0.42), 3.6, 4.2, { color: "#e8b873" }); } },
      poke() { for (let i = 0; i < 4; i++) rings.burst(at("lantern").setY(at("lantern").y - 0.42), 5.4, 3.6, { delay: i * 0.4, color: "#e8b873" }); },
    };
  });

  add("p2", (_, n, at) => {
    const faders = Array.from({ length: 8 }, (_, i) => ({ o: n[`fader${i}`], home: n[`fader${i}`].position.clone() }));
    let last = 0;
    let hype = 0;
    return {
      tick(t, dt, near) {
        hype = Math.max(0, hype - dt * 0.3);
        faders.forEach(({ o, home }, i) => {
          const s = Math.sin(t * (1.1 + i * 0.23) * (1 + hype * 2.4) + i * 1.7) * 0.5 * near;
          o.position.set(home.x, home.y + s * 0.112, home.z - s * 0.52);
        });
        if (near > 0.25 && t - last > 1.5 - hype) { last = t; rings.burst(at("signal"), 2.6 + hype * 2, 2, { upright: true, color: "#e06b9a" }); }
      },
      poke() { hype = 1; people.jump("p2"); },
    };
  });

  add("p1", (_, n, at) => {
    let rain = 0;
    let want = 1;
    let due = 0;
    const home = n.cloud.position.clone();
    return {
      tick(t, dt, near) {
        n.cloud.position.set(home.x + Math.sin(t * 0.35) * 0.5, home.y + Math.sin(t * 0.8) * 0.14, home.z);
        rain = damp(rain, near > 0.3 ? want : 0, 2, dt);
        due += dt * 95 * rain;
        while (due > 1) { due -= 1; const p = at("rain").add(v.set((Math.random() - 0.5) * 3 + Math.sin(t * 0.35) * 0.5, 0, (Math.random() - 0.5) * 1.5)); sparks.emit(p, v.set(0, -3, 0), "#8fc4d8", { size: 0.09, life: 0.75, gravity: 16, drag: 0 }); }
      },
      poke() { want = want > 0.5 ? 0 : 1; if (want) want = 1.6; },
    };
  });

  /** Papan nama di petak kosong berikutnya. */
  let paintSign: ((lines: [string, string]) => void) | null = null;
  add("o14", (p) => {
    const texture = draw(1024, 480, () => {});
    const sign = sheet(3.36, 1.575, texture);
    sign.position.z = 0.175;
    const holder = new Group();
    holder.position.set(...p.marks.sign[0]);
    holder.rotation.y = 0.12;
    holder.add(sign);
    p.content.add(holder);
    paintSign = ([a, b]) => {
      const c = (texture as CanvasTexture).image.getContext("2d") as CanvasRenderingContext2D;
      c.clearRect(0, 0, 1024, 480);
      c.fillStyle = "#fbfaf5";
      c.fillRect(0, 0, 1024, 480);
      c.fillStyle = "#12261f";
      c.textAlign = "left";
      c.font = `500 190px ${font}`;
      c.fillText(a, 64, 222);
      c.fillStyle = MAGENTA;
      c.font = `500 104px ${font}`;
      c.fillText(b, 68, 372);
      texture.needsUpdate = true;
    };
    return { tick(_t, _dt, _near, lamp) { const b = 0.95 - lamp * 0.45; sign.material.color = new Color(b, b, b); }, poke() { people.jump("o14"); } };
  });

  return {
    tick(t: number, dt: number, near: (id: string) => number, lamp: number) { for (const id in actors) actors[id].tick(t, dt, near(id), lamp); },
    poke(id: string, t: number) { if (!actors[id]?.poke) return false; actors[id].poke!(t); return true; },
    sign: (a: string, b: string) => paintSign?.([a, b]),
  };
}
export type Actors = ReturnType<typeof makeActors>;
