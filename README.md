# Portfolio Website

Portfolio of **Gianne Marcko G. Aure**, Computer Engineering student at Cavite State University.
Live at <https://marckoaure.vercel.app>.

A pixel workshop. Scroll down to read about me, or click something on the bench: hardware projects open their own page, and the old PC zooms in to my software projects.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and TypeScript
- Tailwind CSS v4
- [Three.js](https://threejs.org) for the music player
- Deployed on Vercel

## Running locally

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. No environment variables are needed.

## Editing content

| What | Where |
|---|---|
| Name, bio, contact, skills, experience | `data/profile.ts` |
| Projects, hardware and software | `data/projects.ts`, pictures in `public/projects/` |
| Text of the music player steps | `data/player.ts` |
| Certificates (the list, and the wall in the cabin) | `data/certifications.ts`, pictures in `public/certs/` |
| Resume and headshot | `public/resume.pdf`, `public/headshot.png` |
| Colours, type and layout rules | `DESIGN.md`, then `app/globals.css` |

## How the special parts work

- **Workbench** (`components/Workbench.tsx`): original pixel art, exported in layers to `public/bench/`, with positions in `lib/bench.json`. Night and day follow the theme. Every item is a normal link; the zoom is an extra.
- **The PC** (`components/PcDesktop.tsx`, `app/pc/`): a small desktop with windows you can drag, resize, minimize and close. Each program also has its own address.
- **The rock between sections** (`components/OreBand.tsx`, `lib/mine.ts`): every block can be mined. The picture and `lib/ores.json` come from the same script.
- **Music player** (`app/projects/music-player/`, `components/player/`): the model is built in code from the measurements of the real parts. Only the printed case is a mesh (`public/player/case.json`). `scene.js` has one pose per scroll step.
- **Bump Me** (`components/Handshake.tsx`, `lib/webPull.ts`): the hand is a pixel art sheet (`public/hand/glove.png`, 33 frames at 12 a second). The web is plotted on a canvas with the same pixel size, and pulls the clip away before the hand appears.
- Visitors who prefer reduced motion get the same content without the animation.

## Credits

The hand is based on the Human Base Meshes by Blender Studio (CC0).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build (also type-checks) |
| `npm run lint` | ESLint (Next.js and React Compiler rules) |
| `npm start` | Serve the production build |
