import { experience } from "@/data/profile";
import Section from "./Section";

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <div className="mt-10 divide-y divide-line border-y border-line">
        {experience.map((job) => (
          <article key={`${job.role}-${job.company}`} className="grid gap-3 py-8 lg:grid-cols-12 lg:gap-8">
            <p className="text-[0.875rem] tabular-nums text-muted lg:col-span-3 lg:pt-1.5">{job.period}</p>
            <div className="lg:col-span-9">
              <h3 className="text-[1.375rem] font-semibold tracking-[-0.01em]">{job.role}</h3>
              <p className="mt-1 text-muted">{job.company}</p>
              <ul className="mt-4 max-w-[40rem] space-y-2 leading-relaxed text-subtle">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
