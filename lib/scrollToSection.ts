// Glides the page to a section. Native smooth scrolling runs at whatever
// speed the browser likes and feels slow on long jumps, so this one takes 0.5
// to 1.1 s depending on distance. Any wheel, touch or key stops it at once:
// the visitor is always in charge of the scroll.
let cancel: (() => void) | null = null;

const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  cancel?.();

  const end = () => {
    // Move the keyboard to the section too, as a normal anchor link would.
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };
  const from = window.scrollY;
  const goal = () =>
    id === "home"
      ? 0
      : Math.min(
          document.documentElement.scrollHeight - window.innerHeight,
          el.getBoundingClientRect().top + window.scrollY
        );
  history.pushState(null, "", id === "home" ? window.location.pathname : `#${id}`);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, goal());
    end();
    return true;
  }

  const time = Math.min(1100, 500 + Math.abs(goal() - from) * 0.09);
  let raf = 0;
  let t0 = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) window.removeEventListener(e, stop);
    cancel = null;
  };
  const step = (now: number) => {
    t0 ||= now;
    const t = Math.min(1, (now - t0) / time);
    window.scrollTo(0, from + (goal() - from) * ease(t));
    if (t < 1) raf = requestAnimationFrame(step);
    else {
      stop();
      end();
    }
  };
  for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(e, stop, { passive: true });
  cancel = stop;
  raf = requestAnimationFrame(step);
  return true;
}
