/**
 * SEMUA TEKS DAN DATA SITUS ADA DI FILE INI.
 * Ubah teks di antara tanda kutip, simpan, lalu situs ikut berubah.
 *
 * Kalau sebuah data belum ada, isi dengan `null`. Situs akan menampilkan
 * tanda "To be added" yang jelas, bukan karangan.
 */

export const site = {
  name: "Nathanael Bernike",
  /** Dipakai untuk judul tab, Google, dan pratinjau saat link dibagikan. */
  title: "Nathanael Bernike, web developer and photographer",
  description:
    "Portfolio of Nathanael Bernike from Tangerang, Indonesia. Web apps, interface design, photography, and cinematography.",
};

export const hero = {
  intro: "I build web apps and make photos and films. Based in Tangerang, Indonesia.",
};

export const about = {
  title: "About me",
  body: "Informatics graduate from Universitas Multimedia Nusantara. I work with code and cameras.",
};

/**
 * Adegan pembuka. `projects` adalah slug proyek yang tampil bergantian di layar kamera,
 * satu per scroll. Pilih yang sudah punya gambar `wide`. Dua sampai empat proyek paling pas.
 */
export const film = {
  projects: ["pet-hotel", "mentoring-umn", "money-valley"],
  closing: "Every project, seen through one camera.",
};

/* ------------------------------------------------------------------ */
/* Proyek                                                              */
/* ------------------------------------------------------------------ */

/** Gambar disimpan di public/projects/<slug>/. `wide` mendatar 1600x960, `phone` tegak 780x1688. */
export type Shot = { file: string; alt: string; shape: "wide" | "phone" };

export type Project = {
  /** Alamat halaman: /projects/<slug>. Huruf kecil dan tanda hubung saja. */
  slug: string;
  title: string;
  /** Satu sampai dua kalimat untuk halaman utama. */
  summary: string;
  year: string | null;
  role: string | null;
  problem: string | null;
  solution: string | null;
  /** Hanya fakta yang bisa dibuktikan. */
  result: string | null;
  tech: string[];
  link: string | null;
  /** Gambar pertama juga tampil di layar kamera 3D. */
  shots: Shot[];
  /** Keterangan di bawah gambar, misalnya bahwa datanya hanya contoh. */
  note?: string;
};

export const work = { title: "Things I have built, and the part I played." };

export const projects: Project[] = [
  {
    slug: "opname-alfamart",
    title: "Opname system, Alfamart",
    summary: "New store construction progress used to be tracked on paper forms. This web app moves the records, photo evidence, and approvals online.",
    year: "2025",
    role: "Full Stack Developer. I owned the Opname module from requirements and the React front end to the Node.js back end and deployment.",
    problem: "Construction progress for new stores was recorded by hand on physical forms, and the records were not connected to each other. That slowed down reporting and left room for mismatches between the field and the office.",
    solution: "Project staff enter progress per work item, and the app calculates volume and cost differences against the budget plan. Contractors approve or reject each entry with notes, photos serve as evidence, and the final record is exported as a PDF. Access is limited by role and branch.",
    result: "Integrated into the department dashboard and tested in user trials with project staff, contractors, and managers.",
    tech: ["React.js", "Node.js", "Google Sheets API", "Google Apps Script", "Cloudinary", "Vercel", "Render"],
    link: null,
    shots: [],
  },
  {
    slug: "pet-hotel",
    title: "Pet Hotel & Grooming",
    summary: "One app for booking rooms and grooming slots, sending daily pet reports, and following the revenue.",
    year: "2026",
    role: "Design and development.",
    problem: "A pet hotel has to juggle room dates, grooming slots, vaccine schedules, and updates for worried owners, all at the same time.",
    solution: "Customers pick a room from a drawing of the hotel, and the app blocks dates that clash. Staff check pets in and out and write a daily report with a photo that can be shared through WhatsApp. The owner sees revenue, sets prices, and downloads a monthly PDF report.",
    result: null,
    tech: ["Google Apps Script", "Google Sheets"],
    link: null,
    note: "Hotel Bulu and all data shown are samples.",
    shots: [
      { file: "booking.webp", alt: "Customer view: choosing a room by clicking a window of the hotel illustration", shape: "wide" },
      { file: "today.webp", alt: "Owner view of today's rooms, grooming appointments, and arrivals", shape: "wide" },
      { file: "revenue.webp", alt: "Monthly revenue chart with a list of transactions", shape: "wide" },
      { file: "reports.webp", alt: "Daily pet reports with meals, mood, and a picture", shape: "wide" },
      { file: "phone-login.webp", alt: "Login screen on a phone", shape: "phone" },
      { file: "phone-booking.webp", alt: "Booking form on a phone", shape: "phone" },
    ],
  },
  {
    slug: "money-valley",
    title: "Money Valley",
    summary: "A personal budget app that looks like a farming game, built around a pay cycle that runs from the 16th to the 16th.",
    year: "2026",
    role: "Design and development.",
    problem: "Most budget apps assume a month starts on the 1st. My pay cycle does not, and leftover food money was hard to follow.",
    solution: "Every budget, expense, and report follows the 16th to 16th cycle. A daily food allowance carries its leftovers to the dashboard, unexpected income and costs are kept apart, and each period can be saved as a PDF. A viewer account can look without changing anything.",
    result: null,
    tech: ["Google Apps Script", "Google Sheets"],
    link: null,
    note: "All figures shown are sample data.",
    shots: [
      { file: "dashboard.webp", alt: "Pixel art dashboard with income, budget, spending, and savings", shape: "wide" },
      { file: "food.webp", alt: "Daily food budget with a log for each workday", shape: "wide" },
      { file: "log.webp", alt: "Forms for logging an expense or income", shape: "wide" },
      { file: "history.webp", alt: "Transaction history with search and category filter", shape: "wide" },
      { file: "phone-login.webp", alt: "Money Valley login on a phone", shape: "phone" },
      { file: "phone-dashboard.webp", alt: "Dashboard on a phone", shape: "phone" },
    ],
  },
  {
    slug: "mentoring-umn",
    title: "Mentoring UMN 2024",
    summary: "The official website of a campus mentoring program, where new students find their group and the event schedule.",
    year: "2024",
    role: "Website Developer in the program's website division, February to September 2024.",
    problem: "New students needed one place to find their mentoring group, follow the schedule, and learn the values behind the program.",
    solution: "A mascot named Zachery welcomes students and leads them to a group search. The site also covers the event timeline, the 5C values, the divisions, and a gallery.",
    result: "Published as the official website of Mentoring UMN 2024.",
    tech: ["React", "Vite", "Tailwind CSS"],
    link: "https://mentoring2024.vercel.app/",
    shots: [
      { file: "home.webp", alt: "Home page with the owl mascot Zachery and a welcome message", shape: "wide" },
      { file: "timeline.webp", alt: "Event timeline", shape: "wide" },
      { file: "about.webp", alt: "About page explaining the theme of the year", shape: "wide" },
      { file: "phone-home.webp", alt: "Home page on a phone", shape: "phone" },
    ],
  },
  {
    slug: "minko",
    title: "Minko",
    summary: "A furniture store website with product categories and a shopping cart, made by a team of five students.",
    year: "2023",
    role: "Listed as CTO in a team of five students.",
    problem: "The store concept needed a place to present its furniture by category and let visitors collect what they like.",
    solution: "Visitors browse beds, chairs, lamps, mirrors, and tables, then add items to a cart. The site also has an about page, frequently asked questions, and a contact page.",
    result: "Published online as a student team project.",
    tech: ["React"],
    link: "https://minko.vercel.app/",
    shots: [
      { file: "home.webp", alt: "Home page with a modern chair in the opening banner", shape: "wide" },
      { file: "intro.webp", alt: "Introduction section with a sofa set", shape: "wide" },
      { file: "products.webp", alt: "Product page banner", shape: "wide" },
      { file: "phone-home.webp", alt: "Home page on a phone", shape: "phone" },
    ],
  },
  {
    slug: "split-bill",
    title: "Split Bill",
    summary: "Scan a receipt and split the bill between friends.",
    year: null,
    role: null,
    problem: null,
    solution: null,
    result: null,
    tech: ["Google Apps Script", "Gemini"],
    link: null,
    shots: [],
  },
];

/* ------------------------------------------------------------------ */
/* Galeri                                                              */
/* ------------------------------------------------------------------ */

/**
 * Taruh foto di public/gallery/, lalu tambahkan barisnya di sini, misalnya:
 *   { file: "pasar-lama.jpg", alt: "Pedagang di Pasar Lama saat subuh", width: 2400, height: 1600 },
 * `width` dan `height` adalah ukuran asli foto dalam piksel.
 */
export type Photo = { file: string; alt: string; width: number; height: number };
/** `youtube` adalah kode di belakang "watch?v=" pada link YouTube. */
export type Film = { title: string; youtube: string };

export const gallery = {
  title: "Photos and film",
  body: "A selection of my photography and cinematography.",
  photos: [] as Photo[],
  films: [] as Film[],
};

/* ------------------------------------------------------------------ */
/* Pengalaman dan keahlian                                             */
/* ------------------------------------------------------------------ */

export const experience = { title: "Where I have been." };

/** Urut dari yang paling lama. Di situs, yang terbaru tampil paling atas. */
export const career = [
  { title: "Universitas Multimedia Nusantara", year: 2022, period: "2022 to 2026", body: "Bachelor's degree in Informatics." },
  { title: "UMN Documentation", year: 2023, period: "November 2023 to November 2024", body: "Photographer, videographer, and operator." },
  { title: "Alfamart", year: 2025, period: "June to December 2025", body: "Full Stack Developer. Built the Opname module for the department that manages store buildings." },
  { title: "Alfamidi", year: 2026, period: "Since November 2026", body: "Location Data and Information Specialist. I build internal web apps and KPI dashboards that follow new stores from site survey to grand opening." },
];

export const skills = {
  title: "What I work with",
  groups: [
    { name: "Web", items: "React.js, Node.js, JavaScript, Tailwind CSS" },
    { name: "Data and automation", items: "Google Apps Script, Google Sheets, KPI dashboards" },
    { name: "Design", items: "UI and UX design" },
    { name: "Camera", items: "Photography, videography, live event operation" },
  ],
};

/* ------------------------------------------------------------------ */
/* Kontak                                                              */
/* ------------------------------------------------------------------ */

export const contact = {
  title: "Let's work together",
  body: "Tell me about the role or the project. WhatsApp is the fastest way to reach me.",
  /** Nomor WhatsApp dengan kode negara, tanpa tanda + dan tanpa spasi. */
  whatsapp: "6285817784250",
  instagram: "nathann.10",
  linkedin: "https://www.linkedin.com/in/nathanaelbernike",
  /** Taruh file di public/, lalu isi misalnya "/cv-nathanael-bernike.pdf". Selama null, tombolnya tidak tampil. */
  cv: null as string | null,
};

/** Teks tombol dan label kecil. */
export const labels = {
  skip: "Skip to content",
  sections: "Sections",
  previousSection: "Previous section",
  nextSection: "Next section",
  menu: "Menu",
  home: "Back to the start",
  nav: { work: "Work", about: "About", experience: "Experience", gallery: "Gallery", skills: "Skills", contact: "Contact" },
  message: "Message me",
  scenes: "Scenes",
  start: "Start",
  seeWork: "See the work",
  allProjects: "See all projects",
  previousProject: "Previous project",
  viewProject: "View project",
  visitSite: "Visit the site",
  nextProject: "Next project",
  back: "Back",
  openGallery: "Open the gallery",
  whatsapp: "Message me on WhatsApp",
  downloadCv: "Download CV",
  year: "Year",
  role: "My role",
  problem: "Problem",
  solution: "Solution",
  result: "Result",
  tech: "Built with",
  toBeAdded: "To be added",
  noScreens: "Screenshots to be added",
  photoSlot: "Photo to be added",
  filmSlot: "Film to be added",
  notFound: "This page does not exist.",
};
