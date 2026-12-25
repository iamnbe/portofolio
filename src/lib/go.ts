import { set } from "./store";
import { world } from "./world/current";

export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clockText = (hour: number) => {
  const m = Math.round(hour * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function setSun(hour: number | null) {
  world.current?.setHour(hour);
  set({ manual: hour !== null });
}

export function startFlight() {
  if (!world.current) return;
  set({ menu: false, open: null, flying: true });
  world.current.fly(true);
}
export function endFlight() {
  set({ flying: false });
  world.current?.fly(false);
}
