# Portfolio Website

Portfolio of **Gianne Marcko G. Aure**, Computer Engineering student at Cavite State University.
Live at <https://marckoaure.vercel.app>.

One page. The top is a real-time 3D model of a music player I built: scroll and it comes apart, part by part.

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
| Projects | `data/projects.ts`, pictures in `public/projects/` |
| Text of the music player steps | `data/player.ts` |
| Certificates | `data/certifications.ts`, pictures in `public/certs/` |
| Resume and headshot | `public/resume.pdf`, `public/headshot.png` |
| Colours, type and layout rules | `DESIGN.md`, then `app/globals.css` |

## How the special parts work

- **Music player** (`components/player/`): the model is built in code from the measurements of the real parts. Only the printed case is a mesh (`public/player/case.json`). `scene.js` has one pose per scroll step.
- **Bump Me** (`components/Handshake.tsx`, `lib/webPull.ts`): the hand is a Blender render played as a video, colour on top and transparency mask below. The web and the clip are drawn from the time of the hand video, so they stay in step.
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
