"use client";

import { useEffect, useState } from "react";
import { SECTIONS } from "@/data/sections";

// Desktop menu. The current section is the last one whose top has passed a
// line 40% down the screen. Hidden over the workbench, which has its own links.
export default function SideNav() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  const [show, setShow] = useState(false);

  useEffect(() => {
    const read = () => {
      const line = window.innerHeight * 0.4;
      let now: string = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) now = s.id;
      }
      setActive(now);
      const about = document.getElementById("about");
      setShow(!!about && about.getBoundingClientRect().top < window.innerHeight * 0.35);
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
    <nav aria-label="Sections" data-show={show} className="side-nav fixed left-8 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
      <ul>
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="side-link" aria-current={active === s.id ? "location" : undefined}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
