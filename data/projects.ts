// -----------------------------------------------------------------------------
// PROJECTS. Hardware sits on the workbench, software lives inside the PC.
//
//  - Hardware: page at /projects/<slug>. To put a new thing on the bench,
//    add it here and draw it in portfolio-pixel/layers.py.
//  - Software: a window at /pc/<slug>. The icon is /public/bench/pc-<slug>.png.
//  - Pictures of other people's systems need the owner's OK first.
// -----------------------------------------------------------------------------

export type ProjectImage = {
  src: string;
  alt: string;
  caption: string; // say what it is: photo, 3D render, screenshot, sample data
  width: number;
  height: number;
};

type Base = {
  slug: string;
  title: string;
  short: string; // one line, for the workbench tag and the project list
  year: string;
  status?: string; // "Rebuilding", "Concept"... leave out when it is simply done
  role: string;
  tools: string[];
};

export type Hardware = Base & {
  icon: "player" | "robot" | "pegboard"; // the sprite on the bench
  text: string;
  parts: { title: string; text: string }[];
  images: ProjectImage[];
};

export type Software = Base & { text: string; image?: ProjectImage };

export const hardware: Hardware[] = [
  {
    slug: "music-player",
    icon: "player",
    title: "MU-CK music player",
    short: "An ESP32 player I designed and built",
    year: "2026",
    role: "Designer and maker: case, circuit board, firmware",
    tools: ["ESP32, C++", "EasyEDA", "CAD", "3D printing"],
    text: "A pocket music player: my own case, circuit board and firmware.",
    parts: [], // this page has its own 3D story: data/player.ts
    images: [],
  },
  {
    slug: "self-balancing-robot",
    icon: "robot",
    title: "Self-balancing robot",
    short: "Two wheels, and it has to stay upright",
    year: "2024, rebuilding now",
    status: "Rebuilding",
    role: "Project lead, programmer and builder",
    tools: ["Arduino, C++", "PID control", "MPU6050", "CAD", "3D printing"],
    text: "A two-wheeled robot that keeps itself upright. The first version ran in 2024 with a team. Now I'm rebuilding it alone.",
    parts: [
      {
        title: "What version 1 taught me",
        text: "The motor driver lost about 2 volts as heat, the small geared motors were weak, and their current spikes kept resetting the controller.",
      },
      {
        title: "Version 2 starts with the frame",
        text: "Two printed floors, 80 mm apart, held by crossed side braces. I cut each side from 19.9 g to 11.5 g and kept the same screws and holes. The whole frame is printed, and everything fits.",
      },
      {
        title: "Where it is now",
        text: "The new control program also watches wheel speed. It is written but has not run on the new robot yet. Next is assembly, then tuning on the real thing.",
      },
    ],
    images: [
      {
        src: "/projects/robot-v2.webp",
        alt: "3D render of a two-wheeled robot: a white printed frame with crossed side braces, yellow wheels, a battery pack on top and the electronics between two floors.",
        caption: "Version 2, 3D render. The frame is printed and fits.",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/robot-v1.webp",
        alt: "Photo of the first robot on a crowded workbench: two yellow wheels, a foam board top and loose jumper wires.",
        caption: "Version 1, 2024",
        width: 1500,
        height: 841,
      },
    ],
  },
  {
    slug: "tool-holders",
    icon: "pegboard",
    title: "Pegboard tool holders",
    short: "Thirteen holders, drawn around my tools",
    year: "2026",
    role: "Designer and maker",
    tools: ["CAD in Python", "3D printing", "JavaScript", "SVG"],
    text: "Thirteen light tool holders for a printed pegboard, each drawn around the tool it holds.",
    parts: [
      {
        title: "Shaped by the tool",
        text: "A cradle for the multimeter, a rack for pliers, a ring for the glue gun. The battery holder has closed ends, so no tool can touch the terminals.",
      },
      {
        title: "One small clip for all of them",
        text: "Every holder hangs on the same printed clip. I printed the clip in three sizes and kept the one with 0.20 mm of play: it goes in by hand and does not rattle.",
      },
      {
        title: "Then a tool to plan the board",
        text: "The board is 680 by 520 mm, made of 20 printed pieces. I made a small web planner for it: lay out the pieces on a wall, and it counts the connectors and print plates you need.",
      },
    ],
    images: [
      {
        src: "/projects/skadis-holders.webp",
        alt: "3D render of a white pegboard with printed holders for a multimeter, pliers, glue and other bench tools.",
        caption: "The holders, 3D render. The tools are simple stand-ins.",
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/skadis-planner.webp",
        alt: "Screenshot of the planner: a 680 by 520 mm pegboard made of 20 pieces, with a list of board sizes and colours beside it.",
        caption: "The planner, in the browser",
        width: 1440,
        height: 900,
      },
    ],
  },
];

export const software: Software[] = [
  {
    slug: "asis",
    title: "Student information system",
    short: "ASIS, a web system for a learning center",
    year: "2026",
    role: "Full-stack developer, team of five",
    text: "Student records at a learning center were hard to find, duplicated or missing. We replaced the manual process with a web system. I built System Management: users, archive and restore, and activity logs.",
    tools: ["Laravel", "PHP", "MySQL", "Python"],
  },
  {
    slug: "flower-shop-bot",
    title: "Flower shop bot",
    short: "Answers customers in English and Tagalog",
    year: "2026",
    role: "Solo developer",
    text: "Answers common questions in Messenger, in English and Tagalog, and alerts the owner when a customer wants to pay or asks something new.",
    tools: ["Node.js", "PostgreSQL", "Language model API"],
  },
  {
    slug: "pegboard-planner",
    title: "Pegboard planner",
    short: "Lays out a printed pegboard and counts the parts",
    year: "2026",
    role: "Designer and developer",
    text: "Lay out the pieces on a wall, and it counts the connectors and print plates you need. I made it to plan my own board.",
    tools: ["JavaScript", "SVG"],
    image: hardware[2].images[1],
  },
  {
    slug: "do-app",
    title: "DO: Get the Stuff Done",
    short: "A to-do app that shows how close a deadline is",
    year: "2024",
    role: "Co-developer",
    text: "A to-do app that colors each task by how close its deadline is.",
    tools: ["Python"],
  },
  {
    slug: "pi-tech",
    title: "Pi-Tech roadside camera",
    short: "A design for a camera that spots crashes",
    year: "2025",
    status: "Concept",
    role: "Lead researcher and systems designer, team of two",
    text: "A design for a solar-powered camera that spots crashes and alerts emergency responders, with a sample portal where agencies ask for footage. It was not built as a working device.",
    tools: ["System design", "Computer vision research"],
  },
  {
    slug: "this-website",
    title: "This website",
    short: "The workshop you just walked through",
    year: "2026",
    role: "Designer and developer",
    text: "A pixel workshop with real links on the bench, ore to mine on the way down, and a 3D model of my music player that comes apart as you scroll. Every pixel of the workshop comes from a Python script.",
    tools: ["Next.js", "React", "TypeScript", "Three.js", "Python"],
  },
];
