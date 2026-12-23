"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import ThemeToggle from "./ThemeToggle";

type Theme = "dark" | "light";
type ThemeCtx = { theme: Theme; toggle: () => void };

const ThemeContext = createContext<ThemeCtx>({
  theme: "dark",
  toggle: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

// The page colour of each theme: the wipe is painted in the colour we leave.
const PAGE: Record<Theme, string> = { dark: "#14110f", light: "#f1f2ec" };

// The <html data-theme> attribute is the single source of truth: the no-flash
// script in layout.tsx sets it before React loads, and applyTheme writes to it.
// Reading it through useSyncExternalStore keeps React in sync without the old
// "setTheme inside useEffect" that the React Compiler lint flags.
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
const readTheme = (): Theme =>
  (document.documentElement.dataset.theme as Theme) || "dark";
const serverTheme = (): Theme => "dark";

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);
  const [wipe, setWipe] = useState<string | null>(null);

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    // No setState needed: the MutationObserver above sees the attribute change.
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";

    // Reduced motion: switch instantly, no wipe.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(next);
      return;
    }

    // 1. cover the page in the colour of the theme we're leaving
    setWipe(PAGE[theme]);
    // 2. flip the real theme on the next frame, hidden under the panel
    requestAnimationFrame(() => applyTheme(next));
    // 3. remove the cover once it has peeled away
    window.setTimeout(() => setWipe(null), 600);
  }, [theme, applyTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
      <ThemeToggle />

      {wipe && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[90]"
          style={{ background: wipe, animation: "theme-wipe 550ms var(--ease-in-out) forwards" }}
        />
      )}
    </ThemeContext.Provider>
  );
}
