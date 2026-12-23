// A small pixel sprite from /public/bench, shown at twice its size. The image
// optimizer is skipped on purpose: it would smooth the pixels, and the files
// are about 1 KB each.
const SIZE: Record<string, [number, number]> = {
  "icon-player": [18, 30],
  "icon-robot": [36, 38],
  "icon-pegboard": [78, 40],
  "icon-pc": [54, 46],
  "pc-flower-shop-bot": [18, 18],
  "pc-do-app": [18, 18],
  "pc-resume": [16, 18],
  "pc-start": [14, 14],
};

export default function Sprite({ name }: { name: string }) {
  const [width, height] = SIZE[name] ?? [20, 16];
  return (
    <span className="row-icon">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/bench/${name}.png`} alt="" width={width} height={height} loading="lazy" />
    </span>
  );
}
