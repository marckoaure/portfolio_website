---
name: "Portfolio, Gianne Marcko Aure"
pageType: "portfolio"
mode: "Experience"
colors:                      # dark (night) is the default theme
  neutral-surface: "#14110F"
  raised: "#211C18"
  neutral-ink: "#F3F0E4"
  subtle: "#C9C2B6"
  neutral-muted: "#A39B8E"
  border: "#3A322B"
  accent: "#FFD65A"          # the torches
  accent-edge: "#A8741C"
  sprite-ink: "#1B1320"      # the outline of every sprite
colorsLight:                 # day
  neutral-surface: "#F1F2EC"
  raised: "#E3E5DC"
  neutral-ink: "#1B1320"
  subtle: "#433D45"
  neutral-muted: "#625C62"
  border: "#C9CBC0"
typography:
  display: "Jersey 10, monospace"
  body: "Geist, Arial, sans-serif"
  mono: "none"
  weights: [400, 600]
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
radius:
  control: "0"
  image: "0"
motion:
  press: "90ms ease"
  camera: "700 to 1000ms, smoothstep, scale by a steady ratio"
  authoredMoment: "the camera flies into the thing you clicked and steps back out when you return"
darkMode: "yes: night by default, day with the button, choice remembered"
---

# Design System: Portfolio

## Overview

A client or an employer opens one link, often from Messenger on a phone. The page is about Gianne first: the character stands in the middle of a pixel workshop, and the things around them are the work. Scroll down and you go under the ground, to who Gianne is. Click a thing and the camera flies into it.

Direction chosen by Gianne on 2026-12-23: "make my portfolio focused on me instead of my projects", a retro workbench in the spirit of Terraria, hardware on the bench, software inside a PC. All art is original, drawn by a script (`portfolio-pixel/layers.py`), never taken from a game.

## The world

- 640 x 340 art pixels. `--u` in `globals.css` is one art pixel on screen. Everything in the scene is placed in art pixels, so the server lays it out without script.
- The ground line is y = 222. The first screen ends at y = 260. Below that the blocks thin out into the page background: the page is the ground.
- Night and day are two sets of the same picture. The theme button is the time of day.
- Every clickable thing carries a bobbing yellow arrow and is a real link. The same links are a plain list under Projects.
- Wide screens show the whole house beside the name. Phones scroll the bench sideways, with the character in the middle.

## Colour

Warm dark earth at night, pale stone by day. One accent, torch yellow, for the main button, focus and arrows. The PC has its own fixed teal palette, because a screen does not change with the time of day. No violet, no gradients, no glow outside the drawn light.

## Typography

Jersey 10 for the name, headings, project names and buttons. It has one weight, so never bold it. Geist for everything meant to be read. Pixel lettering is never used for running text. Section heading 64/44 px, project page title up to 120 px, body 18/17 px, small 14 px and never smaller.

## Components

- Button: square, 4 px lower edge, moves down 4 px when pressed. Yellow for the one main action, raised neutral for the rest.
- Tag: dark box with a yellow edge, name in pixel type, one line in Geist.
- Rows: sprite, name, one line, ruled with 2 px lines. No floating cards.
- Pictures: 4 px frame, caption under it that says what it is.
- The PC: a desktop from the 1990s. Icons on the left, grey raised keys, blue title bar on the window in front, grey on the others, taskbar with Start. Programs open out of their icon in a few steps.
- The certificates: three small frames on the cabin wall open a pop-up of that same wall (`wall.png`), every certificate in a gold frame with a paper plaque under it. It looks the same by night and by day.
- Rock seams: between sections, six of them, darker and richer with depth: copper, iron, gold, emerald, ruby, diamond. They replace divider lines. A block breaks in one hit, ore in two or three.
- Bag: bottom left, appears with the first ore.

## Motion

- Native scroll. Nothing takes over the wheel.
- The camera moves in a frame loop, not a CSS transition, so pixels stay sharp.
- Small life in the scene: blink, wave, torches, printer, clouds. All CSS, stopped by reduced motion.
- On wide screens a small climber goes down a rope as you read.
- Mining: cracks, a short knock, chips that fall, the ore flies to the bag. Ore glints now and then.
- Bump Me: a web drops straight down, grabs the clip by its top edge and pulls it up. The hand peeks in at the top edge of the screen, no further than its cuff, waves from the wrist three times and leaves. The forearm hardly moves and always leans the same way as the hand. Hand and web are pixel art on one grid: 5 screen pixels to a square, 4 on phones, 6 on tall screens, dark outline, no smoothing.
- The music player page keeps the 3D teardown that follows the scroll.
- Reduced motion: links open straight away, the player jumps between still states, the hand is skipped.

## Do's and Don'ts

- Do label renders as renders and concepts as concepts.
- Do say what Gianne did on team projects.
- Do keep a thing's page honest about what is not finished.
- Don't hide anything important behind the mining: it is a toy.
- Don't show a number without a source.
- Don't scale sprites with smoothing.
