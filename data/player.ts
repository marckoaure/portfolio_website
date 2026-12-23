// The music player's story: one block per scroll step. The 3D model in
// components/player/scene.js has one pose per step, in the same order.
export const playerSteps: { title: string; text: string }[] = [
  {
    title: "Four screws and it opens",
    text: "I designed the case in CAD and printed it. Two halves close on brass inserts, so it can be opened again and again. The design is on its 13th version.",
  },
  {
    title: "A dial, and a wave of the hand",
    text: "The dial scrolls and sets the volume. A gesture sensor above the screen takes swipes: left or right for songs, up or down for volume. I wrote the firmware that draws every menu.",
  },
  {
    title: "One board instead of jumper wires",
    text: "It started on breadboards. I drew a two-layer PCB in EasyEDA, 54 by 100 mm. The ESP32 reads MP3s from a memory card, and the DAC turns them into sound.",
  },
  {
    title: "Its own power",
    text: "USB-C charges a 2000 mAh battery. A boost converter holds a steady 5 volts for the ESP32 and the speaker amplifier.",
  },
  {
    title: "Back together, and playing",
    text: "It has been playing music since November 2026. The next firmware update is written and still being tested on the bench.",
  },
];
