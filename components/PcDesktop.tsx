"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Clock from "./Clock";
import Sprite from "./Sprite";
import { profile } from "@/data/profile";
import { software, type ProjectImage, type Software } from "@/data/projects";

type Win = { slug: string; slot: number; x: number; y: number; small: boolean; full: boolean };

const bySlug = (slug: string) => software.find((p) => p.slug === slug);
const plainClick = (e: MouseEvent) => !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

// A small desktop: click an icon and its program opens in a window you can
// drag, resize, minimize, maximize and close. Every program also has its own
// address, so it can be linked to and works without script.
export default function PcDesktop({ children }: { children: ReactNode }) {
  const first = usePathname().split("/")[2];
  const [wins, setWins] = useState<Win[]>(() => (first && bySlug(first) ? [{ slug: first, slot: 0, x: 0, y: 0, small: false, full: false }] : []));
  const [order, setOrder] = useState<string[]>(() => wins.map((w) => w.slug)); // back to front
  const [menu, setMenu] = useState(false);
  const icons = useRef<HTMLElement>(null);

  const top = [...order].reverse().find((s) => wins.some((w) => w.slug === s && !w.small));

  // Keep the address and the tab title on the program in front.
  useEffect(() => {
    const path = top ? `/pc/${top}` : "/pc";
    if (window.location.pathname !== path) window.history.replaceState(null, "", path);
    document.title = `${top ? bySlug(top)!.title : "Software projects"}, by ${profile.fullName.replace(" G.", "")}`;
  }, [top]);

  const change = (slug: string, next: Partial<Win>) => setWins((all) => all.map((w) => (w.slug === slug ? { ...w, ...next } : w)));
  const front = (slug: string) => setOrder((o) => (o.at(-1) === slug ? o : [...o.filter((s) => s !== slug), slug]));

  const open = (slug: string) => {
    setMenu(false);
    front(slug);
    if (wins.some((w) => w.slug === slug)) return change(slug, { small: false });
    let slot = 0;
    while (wins.some((w) => w.slot === slot)) slot++;
    setWins([...wins, { slug, slot, x: 0, y: 0, small: false, full: false }]);
  };
  const close = (slug: string) => {
    setWins((all) => all.filter((w) => w.slug !== slug));
    setOrder((o) => o.filter((s) => s !== slug));
    icons.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)?.focus({ preventScroll: true });
  };
  const task = (w: Win) => (w.slug === top ? change(w.slug, { small: true }) : (change(w.slug, { small: false }), front(w.slug)));

  // Escape closes the menu first, then the program in front.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menu) setMenu(false);
      else if (top) close(top);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, top]);

  const program = (p: Software, extra?: string) => (
    <Link
      href={`/pc/${p.slug}`}
      prefetch={false}
      data-slug={extra ? undefined : p.slug}
      className={extra}
      onClick={(e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        open(p.slug);
      }}
    >
      <Sprite name={`pc-${p.slug}`} />
      <span>{p.title}</span>
    </Link>
  );

  return (
    <div className="pc">
      <main id="main" className="pc-desk" onPointerDown={() => setMenu(false)}>
        <h1 className="sr-only">My PC: software projects</h1>
        <nav ref={icons} aria-label="Programs" className="pc-icons pixel">
          <ul>
            {software.map((p) => (
              <li key={p.slug}>{program(p)}</li>
            ))}
            <li>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer">
                <Sprite name="pc-resume" />
                <span>Resume.pdf</span>
              </a>
            </li>
          </ul>
        </nav>
        {children}
        {wins.map((w) => (
          <Program key={w.slug} win={w} z={order.indexOf(w.slug)} active={w.slug === top} change={(n) => change(w.slug, n)} front={() => front(w.slug)} close={() => close(w.slug)} />
        ))}
      </main>

      <footer className="pc-bar pixel">
        <button type="button" className="key pc-start" aria-expanded={menu} aria-controls="pc-menu" onClick={() => setMenu(!menu)}>
          <Sprite name="pc-start" />
          Start
        </button>
        <div className="pc-tasks">
          {wins.map((w) => (
            <button key={w.slug} type="button" className="key" aria-pressed={w.slug === top} onClick={() => task(w)}>
              <Sprite name={`pc-${w.slug}`} />
              <span>{bySlug(w.slug)!.title}</span>
            </button>
          ))}
        </div>
        <Link href="/" className="key pc-off">
          Leave<span> the PC</span>
        </Link>
        <p className="pc-clock">
          <Clock />
        </p>
        <div id="pc-menu" className="pc-menu" hidden={!menu}>
          <ul>
            {software.map((p) => (
              <li key={p.slug}>{program(p, "item")}</li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}

function Program({ win, z, active, change, front, close }: { win: Win; z: number; active: boolean; change: (n: Partial<Win>) => void; front: () => void; close: () => void }) {
  const box = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const { title, text, year, role, tools, status, images } = bySlug(win.slug)!;

  // Opens out of its icon, in a few steps like an old PC. Focus moves in.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const icon = document.querySelector(`[data-slug="${win.slug}"]`)?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!icon) return;
    const dx = icon.left + icon.width / 2 - (r.left + r.width / 2);
    const dy = icon.top + icon.height / 2 - (r.top + r.height / 2);
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(0.1)`, opacity: 0.6 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "steps(6)" });
  }, [win.slug]);

  const grab = (e: PointerEvent<HTMLElement>) => {
    if (win.full || e.button || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX - win.x, y: e.clientY - win.y };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const el = box.current;
    if (!drag.current || !el?.parentElement) return;
    // part of the title bar always stays on the desk
    const desk = el.parentElement;
    const x = Math.min(desk.clientWidth - 96, Math.max(120 - el.offsetWidth, e.clientX - drag.current.x + el.offsetLeft)) - el.offsetLeft;
    const y = Math.min(desk.clientHeight - 48, Math.max(0, e.clientY - drag.current.y + el.offsetTop)) - el.offsetTop;
    change({ x, y });
  };
  const drop = () => {
    drag.current = null;
  };

  return (
    <section
      ref={box}
      role="dialog"
      aria-labelledby={`win-${win.slug}`}
      tabIndex={-1}
      hidden={win.small}
      className="pc-win"
      data-active={active}
      data-full={win.full}
      style={{ "--k": win.slot % 5, zIndex: z + 1, translate: win.full ? undefined : `${win.x}px ${win.y}px` } as CSSProperties}
      onPointerDown={front}
      onFocus={front}
    >
      <header className="pixel" onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onDoubleClick={() => change({ full: !win.full })}>
        <Sprite name={`pc-${win.slug}`} />
        <h2 id={`win-${win.slug}`}>{title}</h2>
        <button type="button" className="key" aria-label={`Minimize ${title}`} onClick={() => change({ small: true })}>
          <i className="g-min" />
        </button>
        <button type="button" className="key g-wide" aria-label={`${win.full ? "Restore" : "Maximize"} ${title}`} onClick={() => change({ full: !win.full })}>
          <i className={win.full ? "g-restore" : "g-max"} />
        </button>
        <button type="button" className="key" aria-label={`Close ${title}`} onClick={close}>
          <i className="g-close" />
        </button>
      </header>
      <div className="pc-in" tabIndex={0} role="region" aria-label={`About ${title}`}>
        <p className="pc-lead">{text}</p>
        <dl>
          {[["Status", status], ["Year", year], ["My role", role], ["Built with", tools.join(", ")]].map(
            ([k, v]) =>
              v && (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ),
          )}
        </dl>
        {images && <Pictures images={images} title={title} />}
      </div>
      <div className="pc-ok pixel">
        <button type="button" className="key" onClick={close}>
          OK
        </button>
      </div>
    </section>
  );
}

// The program's pictures in one strip: swipe it, or use the buttons. Each
// picture opens at full size in a new tab.
function Pictures({ images, title }: { images: ProjectImage[]; title: string }) {
  const strip = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const ratio = Math.min(...images.map((i) => i.width / i.height)); // the tallest picture sets the frame

  const go = (n: number) => {
    const el = strip.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({ left: n * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="pc-pics" role="group" aria-label={`Pictures of ${title}`}>
      <ul ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {images.map((i) => (
          <li key={i.src}>
            <figure>
              <a href={i.src} target="_blank" rel="noopener" style={{ aspectRatio: ratio }}>
                <Image src={i.src} alt={i.alt} width={i.width} height={i.height} sizes="(min-width: 64rem) 44rem, 100vw" />
                <span className="sr-only">Open at full size in a new tab</span>
              </a>
              <figcaption>{i.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <div className="pc-turn pixel">
          <button type="button" className="key" aria-disabled={at === 0} onClick={() => go(Math.max(0, at - 1))}>
            Back
          </button>
          <button type="button" className="key" aria-disabled={at === images.length - 1} onClick={() => go(Math.min(images.length - 1, at + 1))}>
            Next
          </button>
          <span aria-live="polite">
            Picture {at + 1} of {images.length}
          </span>
        </div>
      )}
    </div>
  );
}
