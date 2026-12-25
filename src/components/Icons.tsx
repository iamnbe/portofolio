/** Ikon garis kecil, semuanya digambar di kotak 24 x 24. */
const paths = {
  menu: "M4 8h16M4 16h10",
  close: "M6 6l12 12M18 6L6 18",
  up: "M12 19.5v-15M5.8 10.7L12 4.5l6.2 6.2",
  under: "M12 4.5v15M5.8 13.3l6.2 6.2 6.2-6.2",
  eye: "M2.5 12S6 5.6 12 5.6 21.5 12 21.5 12 18 18.4 12 18.4 2.5 12 2.5 12zM12 14.9a2.9 2.9 0 100-5.8 2.9 2.9 0 000 5.8z",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  plane: "M3 13.5l18-8-5.5 15-3.6-5.6L3 13.5zM11.9 14.9L21 5.5",
  photo: "M4 8h3.2L9 5.5h6L16.8 8H20v11H4V8zM12 16.6a3.3 3.3 0 100-6.6 3.3 3.3 0 000 6.6z",
  sun: "M12 16.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4",
  moon: "M20 14.5A8.2 8.2 0 019.5 4 8.2 8.2 0 1020 14.5z",
  radio: "M12 13v8M8.5 9.5a5 5 0 017 0M5.5 6.5a9.2 9.2 0 0113 0M12 13.2a.6.6 0 100-1.2.6.6 0 000 1.2z",
  search: "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L20 20",
  dice: "M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01",
  out: "M8 16l8-8M9.5 8H16v6.5",
  down: "M12 4v13M6.5 12l5.5 5.5L17.5 12M5 21h14",
  mail: "M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6",
  chat: "M4.5 19.5l1.2-3.7A7.9 7.9 0 1112 20a8 8 0 01-3.8-1l-3.7.5z",
  person: "M12 12a3.6 3.6 0 100-7.2 3.6 3.6 0 000 7.2zM5 20c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4",
  pin: "M12 21s6.5-6 6.5-11a6.5 6.5 0 10-13 0c0 5 6.5 11 6.5 11zM12 12.4a2.4 2.4 0 100-4.8 2.4 2.4 0 000 4.8z",
  card: "M4 6h16v12H4zM4 10h16",
  list: "M4 6h16M4 12h16M4 18h16",
  grid: "M5 5h5.5v5.5H5zM13.5 5H19v5.5h-5.5zM5 13.5h5.5V19H5zM13.5 13.5H19V19h-5.5z",
} as const;
export type IconName = keyof typeof paths;
export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);
