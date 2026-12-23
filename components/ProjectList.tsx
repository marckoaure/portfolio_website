import Link from "next/link";
import { hardware, software } from "@/data/projects";
import Section from "./Section";
import Sprite from "./Sprite";

// The same doors as the workbench, as a plain list: for quick readers, search
// engines, and anyone who would rather not hunt through a picture.
function Row({ href, icon, title, short, note }: { href: string; icon: string; title: string; short: string; note?: string }) {
  return (
    <li>
      <Link href={href} className="row">
        <Sprite name={icon} />
        <span>
          <span className="pixel block text-[1.75rem] sm:text-[2rem]">{title}</span>
          <span className="mt-1 block leading-snug text-muted">
            {short}
            {note && ` (${note.toLowerCase()})`}
          </span>
        </span>
      </Link>
    </li>
  );
}

export default function ProjectList() {
  return (
    <Section id="projects" title="Projects">
      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <div>
          <h3 className="text-[1.125rem] font-semibold">On the bench</h3>
          <ul className="mt-4 divide-y-2 divide-line border-y-2 border-line">
            {hardware.map((p) => (
              <Row key={p.slug} href={`/projects/${p.slug}`} icon={`icon-${p.icon}`} title={p.title} short={p.short} />
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-[1.125rem] font-semibold">Inside the PC</h3>
          <ul className="mt-4 divide-y-2 divide-line border-y-2 border-line">
            {software.map((p) => (
              <Row key={p.slug} href={`/pc/${p.slug}`} icon={`pc-${p.slug}`} title={p.title} short={p.short} note={p.status} />
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
