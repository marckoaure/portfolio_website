"use client";

import type { MouseEvent } from "react";
import Image from "next/image";
import { certifications } from "@/data/certifications";

const ID = "cert-wall";
const frames = certifications.flatMap((c) => c.files.map((f) => ({ ...f, title: f.name ?? c.name, issuer: c.issuer, date: c.date, url: c.url })));

// Opens the wall. Growing out of the frame that was clicked takes a few steps,
// like the windows in the PC.
export function openCertWall(from?: Element) {
  const el = document.getElementById(ID) as HTMLDialogElement | null;
  if (!el || el.open) return;
  el.showModal();
  el.querySelector(".wall-in")?.scrollTo(0, 0);
  if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2);
  el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(0.1)`, opacity: 0.6 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "steps(7)" });
}

export function CertButton() {
  return (
    <button type="button" className="btn btn-line" aria-haspopup="dialog" onClick={(e) => openCertWall(e.currentTarget)}>
      See all {frames.length}
    </button>
  );
}

// Every certificate, framed on the cabin wall. The browser's own dialog keeps
// the focus inside, closes on Esc and gives the focus back.
export default function CertWall() {
  const close = (e: MouseEvent<HTMLElement>) => e.currentTarget.closest("dialog")?.close();
  const outside = (e: MouseEvent<HTMLDialogElement>) => e.target === e.currentTarget && e.currentTarget.close();

  return (
    // audit-ok: div-onclick a click beside the wall closes it, the Close button and Esc do the same
    <dialog id={ID} className="wall" aria-labelledby="wall-title" onClick={outside}>
      <header>
        <h2 id="wall-title" className="pixel">
          My certificates <span>{frames.length}</span>
        </h2>
        <button type="button" className="btn btn-solid" onClick={close}>
          Close
        </button>
      </header>
      <div className="wall-in" tabIndex={0} role="region" aria-labelledby="wall-title">
        <ul>
          {frames.map((f) => (
            <li key={f.src}>
              <a href={f.src} target="_blank" rel="noopener" className="frame" aria-label={`Open the certificate at full size: ${f.title}`}>
                <Image src={f.src} alt="" width={f.width} height={f.height} sizes="(min-width: 64rem) 20rem, (min-width: 40rem) 45vw, 90vw" />
              </a>
              <div className="plaque">
                <p>{f.title}</p>
                <p>
                  {f.issuer}, {f.date}
                </p>
                {f.url && (
                  <a href={f.url} target="_blank" rel="noopener noreferrer" aria-label={`Check it on Coursera: ${f.title}`}>
                    Check it on Coursera
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
