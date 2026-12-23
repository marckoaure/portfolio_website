import type { ReactNode } from "react";

// One frame for every normal section: same margins, one rule on top, one
// heading size. The heading is always a real <h2>.
export default function Section({
  id,
  title,
  children,
  roomy = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  /** More space above and below, for the main section of the page. */
  roomy?: boolean;
}) {
  return (
    <section id={id} className={`shell border-t border-line ${roomy ? "py-24 sm:py-32" : "py-20 sm:py-24"}`}>
      <div className="inner">
        <h2 className="text-[1.875rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2.75rem]">{title}</h2>
        {children}
      </div>
    </section>
  );
}
