"use client";

import { useRef, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import ores from "@/lib/ores.json";
import { collect, emptyMine, readMine, strike, watchMine } from "@/lib/mine";

const CELL = 24; // screen pixels: 8 art pixels, drawn 3 times their size

const spot = (c: number, r: number) => ({ left: c * CELL, top: r * CELL }) as CSSProperties;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Chips of rock jump out and fall. Plain elements, gone after half a second.
function chips(rock: HTMLElement, x: number, y: number, colors: string[], count: number) {
  if (still()) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("i");
    el.className = "ore-chip";
    el.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
    rock.append(el);
    const dx = (Math.random() - 0.5) * 90;
    const up = 18 + Math.random() * 34;
    el.animate(
      [
        { transform: "translate(0, 0)", easing: "cubic-bezier(0.2, 0.7, 0.5, 1)" },
        { transform: `translate(${dx * 0.5}px, ${-up}px)`, offset: 0.35, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
        { transform: `translate(${dx}px, ${70 + Math.random() * 40}px)`, opacity: 0 },
      ],
      { duration: 460 + Math.random() * 220 },
    ).onfinish = () => el.remove();
  }
}

// The ore flies from the rock into the bag.
function fly(from: DOMRect, band: number) {
  const bag = document.getElementById("bag");
  if (!bag || still()) return;
  const to = bag.getBoundingClientRect();
  const el = document.createElement("i");
  el.className = "gem ore-fly";
  el.style.setProperty("--i", String(band));
  document.body.append(el);
  const a = `translate(${from.left + 10}px, ${from.top + 10}px)`;
  const b = `translate(${to.left + 14}px, ${to.top + 10}px)`;
  el.animate([{ transform: `${a} scale(1.4)`, easing: "cubic-bezier(0.5, 0, 0.7, 1)" }, { transform: `${b} scale(1)` }], { duration: 520 }).onfinish = () => el.remove();
}

// A seam of rock between two sections. Every block breaks; the ones with ore
// go into the bag. The deeper you scroll, the better the ore.
export default function OreBand({ depth }: { depth: number }) {
  const band = ores.bands[depth];
  const { hits, bag } = useSyncExternalStore(watchMine, readMine, emptyMine);
  const rock = useRef<HTMLDivElement>(null);
  const touch = useRef(false);
  const last = useRef("");

  const veinKey = (i: number) => `${depth}:v${i}`;
  const cellKey = (c: number, r: number) => `${depth}:${c},${r}`;

  const hitVein = (i: number) => {
    const el = rock.current;
    if (!el || (hits[veinKey(i)] ?? 0) >= band.hits) return;
    const [c, r] = band.veins[i];
    const x = (c + 1) * CELL;
    const y = (r + 1) * CELL;
    if (!strike(veinKey(i), band.hits)) return chips(el, x, y, [band.rock[1], band.rock[0], band.colors[0]], 5);
    chips(el, x, y, [...band.colors, band.rock[0]], 14);
    const vein = el.querySelectorAll<HTMLElement>(".vein")[i];
    vein.dataset.gone = "true";
    const left = [...document.querySelectorAll<HTMLElement>(".vein:not([data-gone])")].some((v) => v.offsetLeft + CELL <= v.parentElement!.clientWidth);
    collect(depth, !left);
    const box = vein.getBoundingClientRect();
    requestAnimationFrame(() => fly(box, depth)); // the bag may only just have appeared
  };

  const dig = (e: { clientX: number; clientY: number }, sweep: boolean) => {
    const el = rock.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const c = Math.floor((e.clientX - box.left) / CELL);
    const r = Math.floor((e.clientY - box.top) / CELL);
    if (sweep && last.current === `${c},${r}`) return;
    last.current = `${c},${r}`;
    const i = band.veins.findIndex(([vc, vr]) => c >= vc && c < vc + 2 && r >= vr && r < vr + 2);
    if (i >= 0) return hitVein(i);
    if (band.solid[r]?.[c] === "#" && strike(cellKey(c, r), 1)) chips(el, (c + 0.5) * CELL, (r + 0.5) * CELL, band.rock, 5);
  };

  const next = () => {
    const width = rock.current?.clientWidth ?? 0;
    const i = band.veins.findIndex(([c], n) => (c + 1) * CELL <= width && (hits[veinKey(n)] ?? 0) < band.hits);
    if (i >= 0) hitVein(i);
  };

  const holes = Object.keys(hits).filter((k) => k.startsWith(`${depth}:`) && k[2] !== "v");
  const untouched = bag.every((n) => n === 0);

  return (
    <div className="ore-band" style={{ "--n": depth } as CSSProperties}>
      {/* audit-ok: div-onclick a toy for mouse and touch; the button below does the same from the keyboard */}
      <div
        ref={rock}
        className="ore-rock"
        onPointerDown={(e: PointerEvent) => {
          touch.current = e.pointerType !== "mouse";
          if (!touch.current && e.button === 0) dig(e, false);
        }}
        onPointerMove={(e: PointerEvent) => {
          if (e.pointerType === "mouse" && e.buttons === 1) dig(e, true); // hold and sweep
        }}
        onClick={(e) => touch.current && dig(e, false)}
      >
        {holes.map((k) => {
          const [c, r] = k.slice(2).split(",").map(Number);
          return <i key={k} className="ore-hole" style={spot(c, r)} />;
        })}
        {band.veins.map(([c, r], i) => {
          const n = hits[veinKey(i)] ?? 0;
          const gone = n >= band.hits;
          return (
            <span key={`${i}-${n}`} className="vein" data-gone={gone || undefined} data-cracks={!gone && n > 0 ? band.hits - n : undefined} data-hint={(depth === 0 && i === 0 && untouched && n === 0) || undefined} style={{ ...spot(c, r), "--d": `${(i * 1.7) % 5}s` } as CSSProperties} />
          );
        })}
      </div>
      <button type="button" className="btn ore-key" onClick={next}>
        Mine {band.ore}
      </button>
    </div>
  );
}
