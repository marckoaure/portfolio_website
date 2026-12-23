"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "@/lib/useDialogFocus";
import type { Pull } from "@/lib/webPull";

const VIDEO_SRC = "/spider-man-homecoming-handshake-peter-and-ned-handshake.mp4";

// Free shared counter (Abacus). Every visitor adds to the same number.
const COUNTER = "https://abacus.jasoncameron.dev";
const COUNTER_PATH = "gianne-marcko-aure/portfolio-bumps";

const noSubscribe = () => () => {};
function readCachedCount(): number | null {
  try {
    const saved = localStorage.getItem("bumpCount");
    const n = Number(saved);
    return saved && Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export default function Handshake() {
  const [open, setOpen] = useState(false);
  const cached = useSyncExternalStore(noSubscribe, readCachedCount, () => null);
  const [live, setLive] = useState<number | null>(null);
  const count = live ?? cached; // null until a real number is known

  const backdrop = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const web = useRef<HTMLCanvasElement>(null);
  const hand = useRef<HTMLCanvasElement>(null);
  const handVideo = useRef<HTMLVideoElement>(null);
  const pull = useRef<Pull | null>(null);
  const closing = useRef(false);
  useDialogFocus(backdrop, open);

  const ask = useCallback((action: "get" | "hit") => {
    fetch(`${COUNTER}/${action}/${COUNTER_PATH}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.value !== "number") return;
        setLive(d.value);
        try {
          localStorage.setItem("bumpCount", String(d.value));
        } catch {}
      })
      .catch(() => {}); // the counter is a bonus: no number, no message
  }, []);
  useEffect(() => ask("get"), [ask]);

  const bump = () => {
    closing.current = false;
    setOpen(true);
    if (count !== null) setLive(count + 1); // move at once, then trust the server
    ask("hit");
  };

  // First press or the end of the clip starts the web pull. A second press skips it.
  const close = useCallback(async () => {
    if (closing.current) {
      if (pull.current) pull.current.stop();
      else setOpen(false);
      return;
    }
    closing.current = true;
    const done = () => {
      pull.current = null;
      setOpen(false);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    try {
      const { startPull } = await import("@/lib/webPull");
      if (!shade.current || !clip.current || !web.current || !hand.current || !handVideo.current) return done();
      pull.current = startPull({ backdrop: shade.current, clip: clip.current, web: web.current, hand: hand.current, handVideo: handVideo.current, done });
    } catch {
      done();
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    void import("@/lib/webPull").catch(() => {}); // ready before the clip ends
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      pull.current?.stop();
    };
  }, [open, close]);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="button" onClick={bump} className="btn btn-solid">
          Bump me
        </button>
        <p className="min-h-[1.6em] tabular-nums text-muted" aria-live="polite">
          {count !== null && `${count.toLocaleString("en-US")} ${count === 1 ? "bump" : "bumps"} so far`}
        </p>
      </div>

      {open &&
        createPortal(
          <div ref={backdrop} role="dialog" aria-modal="true" aria-label="Handshake clip" tabIndex={-1} className="fixed inset-0 z-[80] outline-none" onClick={close}>
            <div ref={shade} className="bump-shade absolute inset-0 bg-[rgb(8_9_10/0.86)]" />
            <div className="absolute inset-0 flex items-center justify-center p-5 pt-24">
              <div ref={clip} className="relative w-full max-w-lg origin-top will-change-transform">
                <div className="bump-clip overflow-hidden rounded-[4px] bg-black">
                  <video src={VIDEO_SRC} autoPlay muted playsInline onEnded={close} onError={close} className="block aspect-video w-full object-cover" aria-label="Peter and Ned's handshake from Spider-Man: Homecoming" />
                </div>
              </div>
            </div>
            <canvas ref={hand} aria-hidden className="pointer-events-none fixed top-0 hidden" />
            <canvas ref={web} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />
            <video ref={handVideo} src="/hand/hand.mp4" muted playsInline preload="auto" aria-hidden tabIndex={-1} className="pointer-events-none fixed left-0 top-0 h-px w-px opacity-0" />
            <button type="button" onClick={(e) => { e.stopPropagation(); close(); }} className="btn fixed right-4 top-4 border-[#989ea4] bg-[#121416] text-[#ecedee]">
              Close
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
