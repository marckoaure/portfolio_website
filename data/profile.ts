// -----------------------------------------------------------------------------
// Your personal info. Edit anything here and the whole site updates.
// -----------------------------------------------------------------------------

export const profile = {
  // Public URL of the deployed site (used for Open Graph, sitemap, robots).
  siteUrl: "https://marckoaure.vercel.app",

  firstName: "Gianne Marcko",
  lastName: "Aure",
  fullName: "Gianne Marcko G. Aure",

  // Shown in the hero + browser tab
  role: "Computer Engineering Student",
  tagline: "I build embedded devices and the web apps around them.",

  availableForWork: true,

  // About section, first person. One string per paragraph.
  bio: [
    "I'm a 4th year Computer Engineering student at Cavite State University. I like building the whole thing: the circuit, the firmware, the 3D printed case and the web app that goes with it.",
    "Right now I'm finishing an ESP32 music player and rebuilding a self-balancing robot. I also built a student information system with my internship team and an inquiry bot for a flower shop.",
  ],

  // Short facts beside the photo
  facts: [
    { label: "Lives in", value: "Tagaytay City, Cavite" },
    { label: "Studies", value: "Computer Engineering, Cavite State University" },
    { label: "Open to", value: "Freelance work, part-time roles, collaboration" },
  ],

  location: "Tagaytay City, Cavite, Philippines",
  // IANA timezone used for the live local clock
  timezone: "Asia/Manila",

  email: "marckoaure@gmail.com",

  github: "https://github.com/marckoaure",
  linkedin: "https://www.linkedin.com/in/aure-gianne-marcko-g-280123297/",
  facebook: "https://www.facebook.com/giannemarcko.aure/",

  // Files in /public
  resume: "/resume.pdf",
  headshot: "/headshot.png",
};

// Tools, grouped. Rule: list a tool only if a project on this page used it.
export const skills: { group: string; items: { name: string; where: string }[] }[] = [
  {
    group: "Hardware",
    items: [
      { name: "ESP32 and Arduino, C++", where: "music player, robot" },
      { name: "PCB design in EasyEDA", where: "music player" },
      { name: "CAD and 3D printing", where: "player case, robot frame, tool holders" },
      { name: "Sensors, I2C, SPI, I2S", where: "music player, robot" },
      { name: "PID control", where: "robot" },
    ],
  },
  {
    group: "Web",
    items: [
      { name: "Laravel and PHP", where: "ASIS" },
      { name: "MySQL and PostgreSQL", where: "ASIS, inquiry bot" },
      { name: "Node.js", where: "inquiry bot" },
      { name: "JavaScript and TypeScript", where: "pegboard planner, this site" },
      { name: "Next.js, React, Three.js", where: "this site" },
    ],
  },
  {
    group: "Data and AI",
    items: [
      { name: "Python", where: "ASIS records, CAD scripts" },
      { name: "Language model APIs", where: "inquiry bot" },
      { name: "Data analytics", where: "Google certificates" },
    ],
  },
];

// Work experience for the Experience section. Newest first.
export const experience: {
  role: string;
  company: string;
  period: string;
  points: string[];
}[] = [
  {
    role: "Software Development Intern",
    company: "Algorithmics Learning Hub",
    period: "June to July 2026, 240 hours",
    points: [
      "Built the center's student information system (ASIS) in Laravel and MySQL with a team of five.",
      "Taught Python, Scratch and robotics to students aged 10 to 18, after passing the in-house assistant-teacher exam.",
      "Fixed hardware, tracked equipment and helped at the front desk.",
    ],
  },
  {
    role: "Crew Member",
    company: "McDonald's Philippines",
    period: "August 2025 to March 2026",
    points: ["Worked lobby, kitchen and maintenance stations in a crew of 8 to 10."],
  },
];
