import { skills } from "@/data/profile";
import { certifications } from "@/data/certifications";
import { CertButton } from "./CertWall";
import Section from "./Section";

// Two plain tables: what he uses and where he used it, then certificates.
export default function Skills() {
  return (
    <Section id="skills" title="Skills, and where I used them">
      <div className="mt-10 grid gap-12 lg:grid-cols-3 lg:gap-10">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <h3 className="text-[1.125rem] font-semibold">{group}</h3>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {items.map(({ name, where }) => (
                <div key={name} className="py-3">
                  <dt>{name}</dt>
                  <dd className="mt-0.5 text-[0.875rem] text-muted">{where}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div id="certificates" className="mt-16 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-[1.375rem] font-semibold tracking-[-0.01em]">Certificates and training</h3>
        <CertButton />
      </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {certifications.map((c) => (
          <li key={c.name} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[1fr_auto_4.5rem] sm:items-baseline">
            <div>
              <p>{c.name}</p>
              <p className="text-[0.875rem] text-muted">{c.issuer}</p>
            </div>
            <p className="text-[0.875rem] tabular-nums text-muted">{c.date}</p>
            <p className="sm:text-right">
              {(c.url || c.files.length === 1) && (
                <a href={c.url ?? c.files[0].src} target="_blank" rel="noopener noreferrer" className="link -my-2.5 inline-block py-2.5" aria-label={`View certificate: ${c.name}`}>
                  View
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
