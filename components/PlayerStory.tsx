"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { useTheme } from "./ThemeProvider";
import type { PlayerScene } from "./player/scene";

type State = "loading" | "ready" | "failed";

const subscribeMotion = (notify: () => void) => {
  const q = window.matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", notify);
  return () => q.removeEventListener("change", notify);
};
const readMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The hero and the teardown share one 3D player. The player sits in a sticky
// box behind the text; the text (children) scrolls normally over it. The only
// thing scroll does is tell the model which step is being read:
//   0 = the hero, 1 to 5 = the elements marked [data-step], in order.
export default function PlayerStory({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scene = useRef<PlayerScene | null>(null);
  const [state, setState] = useState<State>("loading");
  const { theme } = useTheme();
  const reduced = useSyncExternalStore(subscribeMotion, readMotion, () => false);

  useEffect(() => {
    const box = wrap.current, el = host.current, tags = labels.current;
    if (!box || !el || !tags) return;
    let dead = false;
    let onScreen = true;
    let centers: number[] = [];
    let line = 0; // the height on screen where a step counts as "being read"
    const cleanup: (() => void)[] = [];
    const small = window.matchMedia("(max-width: 63.99rem)").matches;

    // Measure once per layout, not once per scroll event.
    const measure = () => {
      const stage = el.getBoundingClientRect();
      const beside = stage.height > window.innerHeight * 0.8; // text beside the player, or under it
      line = beside ? window.innerHeight / 2 : (stage.height + window.innerHeight) / 2;
      centers = Array.from(box.querySelectorAll<HTMLElement>("[data-step]")).map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + window.scrollY + r.height / 2;
      });
      read();
    };
    const read = () => {
      const y = window.scrollY + line;
      const points = [box.offsetTop + line, ...centers]; // 0 = page top
      let s = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const span = Math.max(1, points[i + 1] - points[i]);
        s += Math.min(1, Math.max(0, (y - points[i]) / span));
      }
      scene.current?.setStop(s);
    };

    const run = () => {
      const p = scene.current;
      if (!p) return;
      if (onScreen && !document.hidden) p.start();
      else p.stop();
    };

    const load = async () => {
      try {
        const { loadPlayer } = await import("./player/scene");
        if (dead) return;
        const p = await loadPlayer(el, tags, {
          reduced,
          small,
          cancelled: () => dead,
          onFail: () => !dead && setState("failed"),
        });
        if (!p) return;
        if (dead) return p.dispose();
        scene.current = p;
        p.setLook(document.documentElement.dataset.theme !== "light");
        measure();
        p.setStop(p.target, true);
        p.assemble();
        p.draw();
        setState("ready");
        run();
      } catch (e) {
        console.warn("3D player not shown:", e);
        if (!dead) setState("failed");
      }
    };

    window.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", run);

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const tilt = (e: PointerEvent) =>
        scene.current?.setTilt((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      window.addEventListener("pointermove", tilt, { passive: true });
      cleanup.push(() => window.removeEventListener("pointermove", tilt));
    }

    // Text first: the model starts loading only after the page has painted.
    const timer = window.setTimeout(load, 60);

    return () => {
      dead = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", read);
      document.removeEventListener("visibilitychange", run);
      ro.disconnect();
      io.disconnect();
      cleanup.forEach((f) => f());
      scene.current?.dispose();
      scene.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    scene.current?.setLook(theme === "dark");
  }, [theme, state]);

  return (
    <div ref={wrap} className="relative">
      <div className="player-track" aria-hidden>
        <div className="player-stage">
          {/* A still of the same model: shown if 3D is slow or not available. */}
          <Image
            src="/player/still.webp"
            alt=""
            width={642}
            height={1040}
            className="player-still"
            data-state={state}
          />
          <div ref={host} className="player-canvas" data-state={state} />
          <div ref={labels} className="player-labels" data-state={state} />
        </div>
      </div>
      {children}
    </div>
  );
}
