"use client";

import { useEffect, useRef } from "react";

// Wide screens: he climbs down a rope as you read. Decoration only, it says
// how far down the page you are.
export default function Climber() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    const about = document.getElementById("about");
    if (!el || !about) return;
    const read = () => {
      const start = about.offsetTop - window.innerHeight * 0.4;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const t = Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)));
      el.dataset.show = String(window.scrollY > start);
      el.style.setProperty("--t", t.toFixed(4));
      el.style.setProperty("--f", String(Math.floor(window.scrollY / 90) % 2));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  return (
    <div ref={box} className="climb" aria-hidden>
      <i />
    </div>
  );
}
