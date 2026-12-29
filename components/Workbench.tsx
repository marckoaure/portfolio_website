"use client";

import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { hardware } from "@/data/projects";
import { profile } from "@/data/profile";
import bench from "@/lib/bench.json";
import CertWall, { openCertWall } from "./CertWall";

type Hot = keyof typeof bench.hot;
type Sprite = "person" | "robot" | "player" | "printer" | "torch1" | "torch2" | "torch3";

const SPRITES: Sprite[] = ["torch1", "torch2", "torch3", "robot", "player", "printer", "person"];
const FROM = "bench-from"; // which thing the visitor went into, so coming back zooms out of it

// Everything in the scene is placed in art pixels. CSS turns them into screen
// pixels with --u, so the server can lay out the whole picture without script.
const at = (x: number, y: number, w: number, h: number) => ({ "--x": x, "--y": y, "--w": w, "--h": h }) as CSSProperties;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Cam = { x: number; y: number; s: number };
const HOME: Cam = { x: 0, y: 0, s: 1 };

// The camera position that fills the screen with one thing. For the PC that
// is the glass of its screen; for the rest, the thing with some air around it.
function closeUp(world: HTMLElement, key: Hot, scrollY: number): Cam {
  let [x, y, w, h] = bench.hot[key];
  if (key === "pc") [x, y, w, h] = [x + 11, y + 5, 32, 21];
  else [x, y, w, h] = [x - 16, y - 12, w + 32, h + 24];
  const r = world.getBoundingClientRect();
  const u = r.width / bench.world[0];
  const s = key === "pc" ? Math.max(innerWidth / (w * u), innerHeight / (h * u)) : Math.min(innerWidth / (w * u), innerHeight / (h * u));
  const left = innerWidth / 2 - (x + w / 2) * u * s - r.left;
  const top = innerHeight / 2 - (y + h / 2) * u * s - (r.top + window.scrollY - scrollY);
  return { x: left, y: top, s };
}

const aim = (world: HTMLElement, c: Cam) => {
  world.style.transform = c === HOME ? "" : `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
};

// Moves the camera frame by frame. A CSS transition would stretch one blurry
// copy of the picture; this way the pixels stay sharp all the way in. The
// scale grows by a steady ratio, so the speed feels even.
function fly(world: HTMLElement, a: Cam, b: Cam, ms: number) {
  let raf = 0;
  let t0 = 0;
  const step = (now: number) => {
    t0 ||= now;
    const t = Math.min(1, (now - t0) / ms);
    const e = t * t * (3 - 2 * t);
    const s = a.s * (b.s / a.s) ** e;
    const k = (s - a.s) / (b.s - a.s);
    aim(world, t < 1 ? { s, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k } : b);
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export default function Workbench() {
  const root = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const router = useRouter();

  useLayoutEffect(() => {
    const el = root.current, w = world.current, sc = scroller.current;
    if (!el || !w || !sc) return;
    const from = sessionStorage.getItem(FROM) as Hot | null;
    const key: Hot = from && from in bench.hot ? from : "person";

    // Phones: the bench scrolls sideways. Start with the right thing in the middle.
    const [hx, , hw] = bench.hot[key];
    const r = w.getBoundingClientRect();
    sc.scrollLeft += r.left + ((hx + hw / 2) * r.width) / bench.world[0] - innerWidth / 2;

    if (!from) return;
    if (reduced()) return sessionStorage.removeItem(FROM);

    // Coming back from a project: start close up, then step back.
    const near = closeUp(w, key, 0);
    el.dataset.cam = key === "pc" ? "pc" : "near";
    aim(w, near);
    let stop = () => {};
    const start = window.setTimeout(() => {
      sessionStorage.removeItem(FROM);
      el.dataset.cam = "back";
      stop = fly(w, near, HOME, 950);
    }, 60);
    const done = window.setTimeout(() => delete el.dataset.cam, 1060);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(done);
      stop();
      aim(w, HOME);
    };
  }, []);

  const enter = (e: MouseEvent, key: Hot, href: string) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = root.current, w = world.current;
    if (!el || !w || reduced()) return; // an ordinary link
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    sessionStorage.setItem(FROM, key);
    el.dataset.cam = key === "pc" ? "pc" : "near";
    const ms = key === "pc" ? 1000 : 700;
    fly(w, HOME, closeUp(w, key, window.scrollY), ms);
    window.setTimeout(() => router.push(href), ms);
  };

  return (
    <section ref={root} id="home" className="bench" aria-label="Workbench">
      <div className="bench-sky" aria-hidden>
        <i className="orb" />
        <i className="cloud" style={at(334, 48, 70, 20)} />
        <i className="cloud cloud-b" style={at(470, 28, 70, 20)} />
        <i className="cloud" style={at(588, 54, 70, 20)} />
      </div>

      <div className="bench-text">
        <h1 className="pixel">
          <span className="bench-hi">Hey, I&apos;m </span>
          <span className="bench-name">
            <span>Gianne </span>
            <span>Marcko </span>
            <span>Aure</span>
          </span>
        </h1>
        <p>
          {profile.tagline} <span>This is my workbench. Pick something up.</span>
        </p>
        <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
          Resume (PDF)
        </a>
      </div>

      <div ref={scroller} className="bench-scroll">
        <div ref={world} className="bench-world">
          <div className="bench-art" aria-hidden>
            {SPRITES.map((k) => {
              const s = bench[k];
              return <i key={k} className={`sprite sprite-${k}`} style={{ ...at(s.x, s.y, s.w, s.h), "--ay": s.ay, "--n": s.n } as CSSProperties} />;
            })}
          </div>

          <a href="#about" className="hot" style={at(...(bench.hot.person as [number, number, number, number]))}>
            <span className="tag pixel">
              Me <small>Scroll down, or click</small>
            </span>
          </a>
          {hardware.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              onClick={(e) => enter(e, p.icon, `/projects/${p.slug}`)}
              className="hot"
              style={at(...(bench.hot[p.icon] as [number, number, number, number]))}
            >
              <span className="tag pixel">
                {p.title} <small>{p.short}</small>
              </span>
            </Link>
          ))}
          <Link href="/pc" onClick={(e) => enter(e, "pc", "/pc")} className="hot" style={at(...(bench.hot.pc as [number, number, number, number]))}>
            <span className="tag pixel">
              My PC <small>Software projects</small>
            </span>
          </Link>
          {/* Without script this goes to the list further down. */}
          <a
            href="#certificates"
            aria-haspopup="dialog"
            onClick={(e) => {
              e.preventDefault();
              openCertWall(e.currentTarget);
            }}
            className="hot hot-certs"
            style={at(...(bench.hot.certs as [number, number, number, number]))}
          >
            <span className="tag pixel">
              Certificates <small>Take a closer look</small>
            </span>
          </a>
        </div>
      </div>
      {/* Phones: put you in the middle of the screen before the first paint. */}
      <script
        // React only wants this run from the server's HTML, never again in the browser
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `(function(){var s=document.querySelector('.bench-scroll'),w=s&&s.firstElementChild;if(!w)return;var r=w.getBoundingClientRect();s.scrollLeft+=r.left+487*r.width/640-innerWidth/2})()`,
        }}
      />

      <nav aria-label="Page" className="bench-nav pixel">
        <a href="#about">About</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="bench-veil" aria-hidden />
      <CertWall />
    </section>
  );
}
