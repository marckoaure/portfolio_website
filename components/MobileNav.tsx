"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/data/sections";
import { scrollToSection } from "@/lib/scrollToSection";
import { useDialogFocus } from "@/lib/useDialogFocus";

// Phone and tablet menu: a full-screen list of the sections.
export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  useDialogFocus(dialog, open);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false); // the phone was turned: the side menu takes over
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-haspopup="dialog" className="btn btn-line fixed left-4 top-4 z-[60] bg-bg">
        Menu
      </button>

      {open && (
        <div ref={dialog} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} className="fixed inset-0 z-[85] flex flex-col overflow-y-auto overscroll-contain bg-bg px-5 pb-10 pt-4 sm:px-10">
          <button type="button" onClick={() => setOpen(false)} className="btn btn-line -ml-1 self-start">
            Close
          </button>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    // after the menu has gone and given the scroll back
                    window.setTimeout(() => scrollToSection(s.id), 40);
                  }}
                  className="block py-3.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em]"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
