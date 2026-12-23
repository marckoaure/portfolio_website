---
name: "Portfolio, Gianne Marcko Aure"
pageType: "portfolio"
mode: "Experience"
colors:                      # dark is the default theme
  neutral-surface: "#121416"
  raised: "#1A1D20"
  neutral-ink: "#ECEDEE"
  subtle: "#B9BDC1"
  neutral-muted: "#989EA4"   # 6.8:1 on surface
  border: "#2C3034"
colorsLight:
  neutral-surface: "#F7F8F8"
  raised: "#ECEEEF"
  neutral-ink: "#15171A"
  subtle: "#3C4146"
  neutral-muted: "#5F666C"   # 5.5:1 on surface
  border: "#D7DADC"
typography:
  display: "Geist, Arial, sans-serif"
  body: "Geist, Arial, sans-serif"
  mono: "none"
  scale: [14, 16, 18, 22, 30, 44, 124]
  weights: [400, 500, 600]
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
radius:
  control: "6px"
  image: "4px"
motion:
  feedback: "160ms cubic-bezier(0.23, 1, 0.32, 1)"
  overlay: "220ms cubic-bezier(0.23, 1, 0.32, 1)"
  authoredMoment: "the music player assembles on load, then opens up as you scroll"
darkMode: "yes: dark by default, light with the button, choice remembered"
---

# Design System: Portfolio

## Overview

A client or an employer opens one link, often from Messenger on a phone, and has to believe within a few seconds that Gianne builds real things: the circuit, the firmware, the case and the web app. So the first thing on the page is a real object he made, and scrolling takes it apart.

**The one rule: the only colour on the page is the work.** The interface is charcoal and off-white. Every other colour comes from a photo, a screenshot or a model of something he built. No accent colour, no gradient, no glow.

**Why these choices fit the subject**
- Charcoal, not black: the player's knob, screen and boards are black and must stay visible.
- Geist, one family: already the voice of this site, and it stays neutral next to the pixel font on the player's own screen. MU-CK 3D is Archivo, Skadis is Bahnschrift, Daybreak is serif.
- Small radii and ruled lines: printed parts and data tables have edges. No pills, no floating rounded cards.

**Dropped from the old version:** small uppercase monospace labels, 01/02/03 numbers, the wireframe shape, the logo marquee, typed-out text, counting stats, the empty project cards, the intro curtain (its "Hey, I am" is now the first line of the headline).

## Typography

Name 124/60 px, 600. Section heading 44/30 px, 600. Project title 30/24 px, 600. Body 18/17 px, 1.6. Small 14 px, never smaller. Body measure under 68 characters. Times and dates use tabular-nums.

## Layout

Side menu from 1024 px (13rem gutter). Content max 72rem. The hero and the teardown share one sticky player: right half on wide screens, top 46svh on phones. Project rows: 12 columns, images 16:10, split 7:5 and alternating width, one column on phones. Spacing between sections follows weight: 128 around projects, 96 elsewhere.

## Elevation

None on the page. Depth belongs to the objects.

## Components

- Buttons: 6 px radius, ink filled or 1 px outline; press sinks 3 percent; focus is a 2 px outline.
- Project row: image, title, one line of result, role, tools, links. Everything is readable without a click.
- Project without an approved picture: a ruled text row, never an empty box.
- Part label: a thin line from the part to its name, only while that part is the subject.

## Motion

- Native scroll. Nothing takes over the wheel. The player follows the scroll through a critically damped spring, so wheel steps glide.
- Text is visible on load. Only pictures and the player move.
- Reduced motion: the player jumps between still states, the hand is skipped.

## Do's and Don'ts

- Do label renders as renders and concepts as concepts.
- Do say what Gianne did on team projects.
- Don't show a number without a source.
- Don't add colour to the interface.
