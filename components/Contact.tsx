import { profile } from "@/data/profile";
import Clock from "./Clock";
import CopyEmail from "./CopyEmail";
import Section from "./Section";

const LINKS = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Facebook", href: profile.facebook },
  { label: "Resume (PDF)", href: profile.resume },
];

export default function Contact() {
  return (
    <Section id="contact" title="Have something to build?">
      <p className="mt-4 max-w-[36rem] text-[1.125rem] leading-relaxed text-subtle">
        I&apos;m open to freelance work, part-time roles and collaboration. Email is the fastest way to reach me.
      </p>

      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href={`mailto:${profile.email}`} className="link inline-block py-1.5 text-[1.375rem] font-medium [overflow-wrap:anywhere] sm:text-[1.875rem]">
          {profile.email}
        </a>
        <CopyEmail email={profile.email} />
      </div>

      <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-1">
        {LINKS.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-block py-2.5">
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-[0.875rem] text-muted">
        {profile.location}. It is <Clock /> here.
      </p>
    </Section>
  );
}
