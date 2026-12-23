// -----------------------------------------------------------------------------
// PROJECTS, best first. The music player is not here: it has its own section
// at the top of the page (data/player.ts).
//
// To add one: copy a block and fill it in.
//  - With `images`, it becomes a big picture row. Put the files in
//    /public/projects and give their real width and height.
//  - Without `images`, it is a text row in the list below. Never an empty box.
//  - Pictures of other people's systems need the owner's OK first.
// -----------------------------------------------------------------------------

export type ProjectImage = {
  src: string;
  alt: string;
  caption: string; // say what it is: photo, 3D render, screenshot, sample data
  width: number;
  height: number;
};

export type Project = {
  title: string;
  year: string;
  status?: string; // "Rebuilding", "Concept"... leave out when it is simply done
  role: string;
  text: string;
  tools: string[];
  images?: ProjectImage[];
  link?: { label: string; href: string };
};

export const projects: Project[] = [
  {
    title: "Self-balancing robot",
    year: "2024, rebuilding now",
    role: "Project lead, programmer and builder",
    text: "A two-wheeled robot that keeps itself upright. The first version ran in 2024 with a team. I'm now rebuilding it alone, with a frame I designed in CAD and printed, and a control loop that also watches wheel speed.",
    tools: ["Arduino, C++", "PID control", "MPU6050", "CAD", "3D printing"],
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
    title: "Pegboard tool holders and planner",
    year: "2026",
    role: "Designer and maker",
    text: "Thirteen light tool holders for a printed pegboard, each drawn around the tool it holds. For the board itself I made a small web tool: lay out the pieces on a wall, and it counts the connectors and print plates you need.",
    tools: ["CAD in Python", "3D printing", "JavaScript", "SVG"],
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
  {
    title: "Student information system (ASIS)",
    year: "2026",
    role: "Full-stack developer, team of five",
    text: "Student records at a learning center were hard to find, duplicated or missing. We replaced the manual process with a web system. I built System Management: users, archive and restore, and activity logs.",
    tools: ["Laravel", "PHP", "MySQL", "Python"],
  },
  {
    title: "Inquiry bot for a flower shop",
    year: "2026",
    role: "Solo developer",
    text: "Answers common questions in Messenger, in English and Tagalog, and alerts the owner when a customer wants to pay or asks something new.",
    tools: ["Node.js", "PostgreSQL", "Language model API"],
  },
  {
    title: "Pi-Tech roadside camera",
    year: "2025",
    status: "Concept",
    role: "Lead researcher and systems designer, team of two",
    text: "A design for a solar-powered camera that spots crashes and alerts emergency responders, with a sample portal where agencies ask for footage. It was not built as a working device.",
    tools: ["System design", "Computer vision research"],
  },
  {
    title: "DO: Get the Stuff Done",
    year: "2024",
    role: "Co-developer",
    text: "A to-do app that colors each task by how close its deadline is.",
    tools: ["Python"],
  },
];
