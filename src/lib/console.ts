import { places } from "@/content/site";
import { endFlight, setSun, startFlight } from "./go";
import { goTo } from "./scroll";
import type { World } from "./world/engine";

/** Sapaan untuk yang membuka DevTools. Perintahnya sungguh berfungsi. */
export function greet(world: World) {
  const plot = {
    fly: () => (startFlight(), "Arrow keys or the mouse. plot.land() when you have had enough."),
    land: () => (endFlight(), "Smooth."),
    night: () => (setSun(20.5), "Lights on."),
    day: () => (setSun(10), "Good morning."),
    clock: () => (setSun(null), "Back to story time."),
    flip: () => (world.flip(), "1 is a place, 0 is a plot nobody has built on yet."),
    wave: () => (world.wave(), "Careful with the coffee."),
    party: () => (setSun(20.5), world.fireworks(), "For you."),
    go: (n: number) => (goTo(`stop:${n}`) ? places.find((p) => p.n === n)?.role : "Pick a number from 1 to 13."),
    world,
  };
  Object.assign(window, { plot });
  console.log(
    "%cYou looked under the table.%c\nThis board is Three.js with baked light, no game engine. Try these:\n\nplot.flip()    plot.night()    plot.party()\nplot.fly()     plot.wave()     plot.go(12)\n\nThe code is on GitHub: https://github.com/iamnbe/portofolio",
    "font: 600 22px system-ui; color: #b0205f",
    "font: 14px/1.6 system-ui",
  );
}
