/**
 * SEMUA TEKS DAN DATA SITUS ADA DI FILE INI.
 * Ubah teks di antara tanda kutip, simpan, lalu situs ikut berubah.
 *
 * Kalau sebuah data belum ada, isi dengan `null` atau daftar kosong `[]`. Situs akan menampilkan
 * tempat kosong yang rapi, bukan karangan.
 */

export const site = {
  name: "Nathanael Bernike",
  /** Dipakai untuk judul tab, Google, dan pratinjau saat link dibagikan. */
  title: "Nathanael Bernike, web developer in Tangerang",
  description: "Portfolio of Nathanael Bernike. Internal web systems, dashboards, and websites, plus every place he has worked, built as one small board you can fly over.",
};

export const hero = {
  tagline: "Code that runs, design that clicks.",
  intro: "I build web systems in Tangerang, Indonesia. This board holds every place I have worked.",
};

/**
 * Bagian profil: papan foto raksasa di belakang kota mini. Gambarnya ada di public/me/.
 * `sides.webp` berisi tiga foto berjajar, masing-masing 1000x1333, dengan wajah di titik yang sama.
 */
export const me = {
  title: "The pilot, at a larger scale",
  text: "I am Nathan, an Informatics graduate from Universitas Multimedia Nusantara. I turn manual work into web systems, test them in the field, and explain them to the people who use them.",
  aside: "The small one in the plane is me too.",
  hint: "The big board has three sides. Tap it.",
  found: "Those were all three of my good sides.",
  /** Yang pertama diucapkan pilotnya saat papannya berputar ke arah pengunjung. */
  pilot: ["Hi. That is me, only bigger.", "Same hair, smaller plane.", "Tap the board, it turns."],
  chatter: ["Is he looking at us?", "He looks taller up there.", "Which one is flying?"],
  portrait: { file: "nathan.webp", alt: "Nathanael Bernike in a dark collarless jacket, looking at the camera with a slight smile", width: 1080, height: 1440 },
  seated: { file: "seated.webp", alt: "Nathan sitting sideways on a wooden chair, one arm over its back, looking into the distance", width: 1800, height: 1200 },
  film: { file: "loop.mp4", poster: "poster.webp", alt: "A short silent video of Nathan straightening his glasses, with a UMN medal around his neck" },
};

/* ------------------------------------------------------------------ */
/* Pengalaman                                                          */
/* ------------------------------------------------------------------ */

/** Foto disimpan di public/photos/. `width` dan `height` adalah ukuran asli dalam piksel. */
export type Photo = { file: string; alt: string; width: number; height: number };
export type Kind = "Code" | "Camera" | "Crew" | "Cafe" | "Study";

export type Place = {
  /** Nomor petak, urut dari yang paling lama. Jangan diubah: modelnya memakai nomor ini. */
  n: number;
  role: string;
  /** Nama pendek tempatnya. */
  org: string;
  /** Nama lengkap perusahaan atau acaranya, kalau berbeda. */
  full?: string;
  kind: Kind;
  period: string;
  /** Tahun singkat untuk daftar. */
  years: string;
  where: string;
  /** Satu kalimat yang tampil di rute. */
  line: string;
  /** Rincian di panel dan di daftar. */
  points: string[];
  tools?: string[];
  /** Slug proyek yang lahir di tempat ini. */
  project?: string;
  /** Petunjuk rahasia di petaknya, dan kalimat setelah ditemukan. */
  hint: string;
  found: string;
  /** Ucapan orang-orang kecil di petak ini. */
  chatter: string[];
  /** Jam saat petak ini dikunjungi, 0 sampai 24. */
  hour: number;
  photos: Photo[];
};

/** Urut dari yang paling baru. Urutan ini juga jalur terbang pesawatnya. */
export const places: Place[] = [
  {
    n: 13,
    role: "Location Data and Information Specialist",
    org: "Alfamidi",
    full: "PT Midi Utama Indonesia, Tbk",
    kind: "Code",
    period: "November 2026 to now",
    years: "2026",
    where: "Tangerang",
    line: "I design and build the Expansion & Location System, an internal web app that follows every new store from site survey to grand opening.",
    points: [
      "Moved store tracking from site survey to grand opening into one digital system.",
      "Brought data from the Survey, Investment, Legal, Renovation, and Operations divisions into one central database.",
      "Automated the progress calculations for permit documents and physical construction.",
      "Built interactive KPI dashboards that support the evaluation of branch expansion.",
    ],
    tools: ["Google Apps Script", "Google Sheets"],
    project: "expansion-system",
    hint: "Five small stands feed one database. Tap the board to wake them up.",
    found: "Survey, Investment, Legal, Renovation, Operations. All connected.",
    chatter: ["Is this corner still vacant?", "All five of us, one database.", "Which branch is next?"],
    hour: 9.5,
    photos: [],
  },
  {
    n: 12,
    role: "Full Stack Developer",
    org: "Alfamart",
    full: "PT Sumber Alfaria Trijaya, Tbk",
    kind: "Code",
    period: "June to December 2025",
    years: "2025",
    where: "Tangerang",
    line: "I built the Opname module, which moved the checking and approval of new store construction from paper forms to the web.",
    points: [
      "Owned the module from requirements analysis to the React.js frontend, the Node.js backend, and deployment on Vercel and Render, with Google Sheets as the database.",
      "Built role-based login for project staff and contractors, with data access limited by branch.",
      "Created a progress form that calculates volume and cost differences against the budget plan (RAB), with photo evidence.",
      "Built a digital approval flow with approve, reject, and rejection notes, plus PDF handover reports.",
      "Developed a stamped-document archive that emails managers and coordinators automatically.",
      "Integrated the module into the dashboard of the Building Management and Maintenance department with the team, and ran user trials with project staff, contractors, and managers.",
    ],
    tools: ["React.js", "Node.js", "JavaScript", "Google Apps Script", "Google Sheets API", "Vercel", "Render"],
    project: "opname-alfamart",
    hint: "This building still needs a signature. Tap the board to stamp it.",
    found: "Approved. No paper was harmed.",
    chatter: ["Is there photo evidence?", "No more paper forms.", "Volume checked."],
    hour: 12.2,
    photos: [],
  },
  {
    n: 11,
    role: "Barista",
    org: "Atas Meja Board Game Cafe",
    kind: "Cafe",
    period: "August 2024 to April 2025",
    years: "2024",
    where: "Serpong Utara",
    line: "Part-time barista. I made coffee and non-coffee drinks, and looked after the people who ordered them.",
    points: [
      "Prepared a variety of coffee and non-coffee drinks.",
      "Gave customers careful service and kept every cup at the same quality.",
    ],
    hint: "The coffee looks a little plain. Tap the board to pour the milk.",
    found: "Latte art, five by five. You may see that letter again.",
    chatter: ["Less ice, please.", "Careful, it is hot.", "One more cup."],
    hour: 16.3,
    photos: [],
  },
  {
    n: 10,
    role: "Game Master",
    org: "Atas Meja Board Game Cafe",
    kind: "Cafe",
    period: "June 2024 to April 2025",
    years: "2024",
    where: "Serpong Utara",
    line: "I taught the rules, kept the games moving, and solved problems at the table.",
    points: [
      "Guided games and made sure every player understood the rules.",
      "Solved problems quickly and kept each game moving.",
      "Gathered player feedback to improve the experience.",
      "Sharpened my communication, time management, and problem solving.",
    ],
    hint: "It is your turn. Tap the board to roll the dice.",
    found: "Good roll. The Game Master approves.",
    chatter: ["Whose turn is it?", "Read me the rules again.", "Two wood for one stone?"],
    hour: 19.7,
    photos: [],
  },
  {
    n: 9,
    role: "Website Developer",
    org: "Mentoring UMN 2024",
    full: "Character Building Mentoring UMN 2024",
    kind: "Code",
    period: "February to September 2024",
    years: "2024",
    where: "Universitas Multimedia Nusantara",
    line: "I helped build the official website where new students find their mentoring group and the event schedule.",
    points: [
      "Worked in the website division of the campus mentoring program.",
      "Focused on the front end, a smooth user experience, and site performance.",
    ],
    tools: ["React", "Vite", "Tailwind CSS"],
    project: "mentoring-umn",
    hint: "Somebody should press Enter. Tap the board.",
    found: "Page loaded. That is the real website on the screen.",
    chatter: ["Which group am I in?", "It works on my phone.", "Who pressed Enter?"],
    hour: 21.6,
    photos: [],
  },
  {
    n: 8,
    role: "Photographer",
    org: "PPIF UMN 2024",
    kind: "Camera",
    period: "January to September 2024",
    years: "2024",
    where: "Universitas Multimedia Nusantara",
    line: "I photographed the event and its activities, with care for composition and light.",
    points: [
      "Captured the important moments at events and activities.",
      "Used composition and lighting so that each photo documents the moment and still tells a story.",
    ],
    hint: "Everyone is ready. Tap the board to take the group photo.",
    found: "Nobody blinked. Rare.",
    chatter: ["Say cheese.", "Were my eyes closed?", "One more, please."],
    hour: 6.9,
    photos: [],
  },
  {
    n: 7,
    role: "Photographer, Videographer, and Operator",
    org: "UMN Documentation",
    kind: "Camera",
    period: "November 2023 to November 2024",
    years: "2023",
    where: "Tangerang",
    line: "I documented campus events as a photographer, camera person, videographer, and operator.",
    points: ["Worked behind the camera and the operator desk for a full year of campus events."],
    hint: "The big button on top still works. Tap the board to take a postcard.",
    found: "Your postcard is ready.",
    chatter: ["Rolling.", "Battery is almost empty.", "Get my good side."],
    hour: 10.2,
    photos: [],
  },
  {
    n: 6,
    role: "Team Leader",
    org: "Jakarta Fair 2023",
    full: "PT CitraDimensi Arthali, for the brand Cedea",
    kind: "Crew",
    period: "June to July 2023",
    years: "2023",
    where: "North Jakarta",
    line: "I led the team at the Cedea booth during Jakarta Fair 2023.",
    points: [
      "Coordinated and supervised the booth team.",
      "Kept daily operations running and took care of visitors.",
      "Motivated the team to reach its goals together.",
    ],
    hint: "A fair needs fireworks. Tap the board.",
    found: "That one was for the whole team.",
    chatter: ["Where is the Cedea booth?", "Can I taste this?", "It is so crowded."],
    hour: 18.5,
    photos: [],
  },
  {
    n: 5,
    role: "Equipment and Decorations",
    org: "UMN Radio Active 2023",
    full: "UMN Radio",
    kind: "Crew",
    period: "May to November 2023",
    years: "2023",
    where: "Tangerang",
    line: "I designed the stage and booth concepts, worked with the vendors, and decorated them to plan.",
    points: [
      "Handled the equipment, including the stage and booth vendors.",
      "Designed the stage and booth concepts.",
      "Decorated both according to the design.",
    ],
    hint: "The crowd wants one more song. Tap the board.",
    found: "Encore.",
    chatter: ["Louder.", "One more song.", "I can see the stage."],
    hour: 20.6,
    photos: [],
  },
  {
    n: 4,
    role: "Security",
    org: "Mentoring UMN 2023",
    full: "Character Building Mentoring UMN 2023",
    kind: "Crew",
    period: "March to December 2023",
    years: "2023",
    where: "Tangerang",
    line: "I kept the events orderly and dealt with surprises as they came.",
    points: [
      "Maintained order during events and made sure participants followed the rules.",
      "Solved problems and made quick decisions in unexpected situations.",
    ],
    hint: "Nobody gets in while the barrier is down. Tap the board.",
    found: "Welcome in. One line, please.",
    chatter: ["One line, please.", "Student card, please.", "Almost there."],
    hour: 7.6,
    photos: [],
  },
  {
    n: 3,
    role: "Equipment and Security",
    org: "Social Is Me by HIMSI",
    kind: "Crew",
    period: "September to November 2022",
    years: "2022",
    where: "Tangerang",
    line: "Social Is Me raises awareness of sexual violence on campus, together with the UMN PPKS task force. I took care of equipment and security.",
    points: [
      "Social Is Me works under the Information Systems Student Association (HIMSI).",
      "It educates the campus community about sexual violence, together with the UMN PPKS task force.",
      "My part was the equipment and the security of the event.",
    ],
    hint: "The lantern can warm the whole circle. Tap the board.",
    found: "Thank you for sitting with them for a moment.",
    chatter: ["I am listening.", "You are not alone.", "Take your time."],
    hour: 13,
    photos: [],
  },
  {
    n: 2,
    role: "Maintenance",
    org: "UMN Radio",
    kind: "Crew",
    period: "February 2022 to December 2023",
    years: "2022",
    where: "Tangerang",
    line: "I looked after all the technical equipment at UMN Radio, on air and off.",
    points: [
      "Responsible for every technical aspect of the radio, during broadcasts and between them.",
      "Also worked as operator, with the mixer and other technical equipment.",
    ],
    hint: "This tower plays real sound. Tap the board to go on air.",
    found: "You are on air. Tap again to go quiet.",
    chatter: ["Mic check.", "We are on air.", "A bit more treble."],
    hour: 17.7,
    photos: [],
  },
  {
    n: 1,
    role: "Informatics student",
    org: "Universitas Multimedia Nusantara",
    kind: "Study",
    period: "2022 to 2026",
    years: "2022",
    where: "Tangerang",
    line: "Where it all started. I studied Informatics here and graduated in 2026.",
    points: [
      "Computer Science degree, 2022 to 2026.",
      "Thesis: a comparison of Random Forest and XGBoost for rainfall classification, to support flood mitigation in DKI Jakarta.",
      "Built Minko, a furniture store website, in a team of five students.",
    ],
    project: "minko",
    hint: "The rain is from my thesis. Tap the board to change the weather.",
    found: "Forecast updated. The trees are a Random Forest, by the way.",
    chatter: ["Is it going to rain?", "Class moved again.", "Did you bring an umbrella?"],
    hour: 19.9,
    photos: [],
  },
];

/** Tulisan di papan nama petak kosong berikutnya, dan ucapan orang di sana. */
export const nextPlot = { sign: ["Plot 14", "Still open"] as [string, string], chatter: ["This spot is free.", "Good view from here."] };

/* ------------------------------------------------------------------ */
/* Proyek                                                              */
/* ------------------------------------------------------------------ */

/**
 * Gambar disimpan di public/projects/<slug>/. `wide` mendatar 1600x960, `phone` tegak 780x1688.
 * `front` menandai gambar tegak yang jadi ponsel di depan kartu. Tanpa tanda, dipakai yang pertama.
 */
export type Shot = { file: string; alt: string; shape: "wide" | "phone"; front?: true };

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
  /** Gambar mendatar pertama jadi kartunya. */
  shots: Shot[];
  /** Selama belum ada tangkapan layar: nomor petak yang jadi gambar kartunya. */
  art?: number;
  /** Keterangan di bawah gambar, misalnya bahwa datanya hanya contoh. */
  note?: string;
};

/** Urutan kartu proyek. */
export const projects: Project[] = [
  {
    slug: "expansion-system",
    title: "Expansion & Location System",
    summary: "An internal web app at Alfamidi that follows new stores from the first site survey to the grand opening.",
    year: "2026",
    role: "Design and development, as Location Data and Information Specialist.",
    problem: "Before a new store opens, it passes through five divisions: Survey, Investment, Legal, Renovation, and Operations.",
    solution: "The app tracks each store digitally and keeps data from all five divisions in one central database. Progress on permit documents and physical construction is calculated automatically.",
    result: "Interactive KPI dashboards support the evaluation of branch expansion.",
    tech: ["Google Apps Script", "Google Sheets"],
    link: null,
    art: 13,
    shots: [],
  },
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
    note: "Real screens. Company logos, store names, codes, people, and dates have been removed.",
    shots: [
      { file: "cover.webp", alt: "Three screens of the Opname system: the final record with approved items, the store picker, and the contractor's home page", shape: "wide" },
      { file: "steps.webp", alt: "Choosing the store, the scope of work, and the location number before an entry", shape: "wide" },
      { file: "history.webp", alt: "Final record table with category, type of work, final volume, approval status, and a button to download the PDF", shape: "wide" },
      { file: "contractor.webp", alt: "Contractor's home page with two choices: approvals and history", shape: "wide" },
    ],
  },
  {
    slug: "gym-4x",
    title: "Gym 4X",
    summary: "A workout log for the iPhone that saves a set with one tap, works without a signal, and tells you which animal you lifted today.",
    year: "2026",
    role: "Idea, requirements, and design direction. The code was written together with Claude.",
    problem: "There is little time to type between two sets, the signal in a gym is often bad, and four different training days are hard to remember.",
    solution: "The app opens on today's exercises with the weight from last time already filled in. Everything is saved on the phone first and synced once the connection is back. It draws load charts and a calendar, and turns the day's total into a card that compares it with something of the same weight, from a jug of water to a T. rex.",
    result: "Covered by unit, database access, and end-to-end tests at iPhone screen sizes.",
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Playwright"],
    link: null,
    note: "All workouts shown are sample data. The app itself is in Indonesian.",
    shots: [
      { file: "cover.webp", alt: "Share card reading 7.248 kg, equal to one T. rex, next to the workout of the day and a chart of the weights", shape: "wide" },
      { file: "phone-today.webp", alt: "Today's workout with large buttons for the number of repetitions", shape: "phone" },
      { file: "phone-share.webp", alt: "Share screen with a card that compares the total weight with a T. rex", shape: "phone" },
      { file: "phone-calendar.webp", alt: "Calendar of the month with training and rest days, and the total of one session", shape: "phone", front: true },
    ],
  },
  {
    slug: "kilau",
    title: "Kilau",
    summary: "A photo editor that runs in the browser and installs on the iPhone. The photos are edited on the device and the originals are never changed.",
    year: "2026",
    role: "Idea, requirements, and design direction. The code was written together with Claude.",
    problem: "I wanted an editor with the full set of tools, elegant to use, that works on my iPhone as well as on a laptop.",
    solution: "All the color work runs on the graphics chip through WebGL 2, so the photo follows the slider. There are tone curves, color grading, lens blur, layered masks, and object removal, and a small AI model on the device finds the subject. It opens JPEG, HEIC, and camera RAW files, and keeps working without a connection.",
    result: "44 unit tests cover the color, geometry, mask, and history code.",
    tech: ["React", "TypeScript", "WebGL 2", "Vite", "ONNX Runtime", "IndexedDB"],
    link: "https://lightroom-jade.vercel.app",
    note: "The portraits are of me. The app itself is in Indonesian.",
    shots: [
      { file: "cover.webp", alt: "The editor on a laptop: a portrait of Nathan on a wooden chair next to the color sliders", shape: "wide" },
      { file: "phone-presets.webp", alt: "A portrait in black and white on a phone, with the list of presets below it", shape: "phone", front: true },
      { file: "phone-color.webp", alt: "The same portrait in color, with white balance, vibrance, and saturation controls", shape: "phone" },
      { file: "phone-start.webp", alt: "Start screen with a mountain lake at sunset and a button to choose a photo", shape: "phone" },
    ],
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
    slug: "split-bill",
    title: "Split Bill",
    summary: "Scan a receipt, tap who ordered what, and send everyone their share.",
    year: "2026",
    role: "Design and development.",
    problem: "Splitting a group bill by hand gets messy once tax, service, and discounts are involved.",
    solution: "Gemini reads the receipt from a photo, and the items arrive already filled in. Pick a person, tap what they ordered, and the app divides tax, service, and discounts in proportion, for up to 20 people. The summary can be shared as an image, and saved bills are kept in Google Sheets behind a password.",
    result: null,
    tech: ["Google Apps Script", "Google Sheets", "Gemini"],
    link: null,
    note: "The receipt, names, and prices are samples. The wide picture lays the steps side by side, in the app they form one column.",
    shots: [
      { file: "cover.webp", alt: "The steps of Split Bill side by side: scanning a receipt, assigning the items, and the total per person", shape: "wide" },
      { file: "phone-assign.webp", alt: "Assigning items to four people by tapping them", shape: "phone" },
      { file: "phone-people.webp", alt: "What each person ordered and has to pay", shape: "phone" },
      { file: "phone-share.webp", alt: "Summary image, ready to download or share", shape: "phone", front: true },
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
];

/* ------------------------------------------------------------------ */
/* Keahlian                                                            */
/* ------------------------------------------------------------------ */

export const skills = [
  { name: "Web", items: ["React.js", "Node.js", "JavaScript", "HTML and CSS", "Tailwind CSS", "Flask", "Vercel", "Render"] },
  { name: "Data", items: ["Microsoft Excel", "Python with Pandas and OpenPyXL", "Basic SQL", "Google Sheets", "Google Apps Script", "KPI dashboards"] },
  { name: "Testing", items: ["Manual testing in the field", "UI and UX testing", "System documentation", "User manuals"] },
  { name: "AI tools", items: ["Claude", "ChatGPT", "Gemini"] },
  { name: "Design", items: ["UI and UX design", "Stage and booth design"] },
  { name: "Camera", items: ["Photography", "Videography", "Live event operation"] },
  { name: "Languages", items: ["Indonesian (native)", "English (TOEIC 870 out of 990)"] },
];

/* ------------------------------------------------------------------ */
/* Galeri                                                              */
/* ------------------------------------------------------------------ */

/** `youtube` adalah kode di belakang "watch?v=" pada link YouTube. */
export type Film = { title: string; youtube: string };

/**
 * Taruh foto di public/photos/, lalu tambahkan barisnya di sini, misalnya:
 *   { file: "pasar-lama.jpg", alt: "Pedagang di Pasar Lama saat subuh", width: 2400, height: 1600 },
 * Selama masih kosong, situs menampilkan polaroid yang belum dicuci.
 */
export const gallery = {
  photos: [] as Photo[],
  films: [] as Film[],
};

/* ------------------------------------------------------------------ */
/* Kontak                                                              */
/* ------------------------------------------------------------------ */

export const contact = {
  /** Nomor WhatsApp dengan kode negara, tanpa tanda + dan tanpa spasi. */
  whatsapp: "6285817784250",
  email: "nathanaelbernike@gmail.com",
  linkedin: "https://www.linkedin.com/in/nathanaelbernike",
  instagram: "nathann.10",
  /** Isi alamat profilnya, misalnya "https://github.com/iamnbe", kalau mau ditampilkan. Selama null, tautannya tidak tampil. */
  github: null as string | null,
  /** Taruh file di public/, lalu isi misalnya "/cv-nathanael-bernike.pdf". Selama null, tombolnya tidak tampil. */
  cv: "/cv-nathanael-bernike.pdf" as string | null,
  /** Pesan WhatsApp yang sudah terisi. Yang kedua dipakai kalau pengunjung menemukan semua rahasia. */
  message: "Hi Nathan, I just saw your portfolio.",
  secretMessage: "Hi Nathan, I found all 13 secrets on your board.",
};
