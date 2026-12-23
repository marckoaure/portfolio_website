"use client";

import { useEffect } from "react";
import { scrollToSection } from "@/lib/scrollToSection";

// Every "#section" link on the page is a real link (works without JavaScript,
// can be opened in a new tab). This only makes the jump glide.
export default function AnchorScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href^='#']");
      if (!a) return;
      if (scrollToSection(a.getAttribute("href")!.slice(1))) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
