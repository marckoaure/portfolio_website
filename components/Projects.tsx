import Image from "next/image";
import { projects, type Project, type ProjectImage } from "@/data/projects";
import Section from "./Section";

function Picture({ image, sizes, className }: { image: ProjectImage; sizes: string; className?: string }) {
  return (
    <figure className={className}>
      <div className="frame aspect-[16/10]">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} />
      </div>
      <figcaption className="mt-2 text-[0.875rem] text-muted">{image.caption}</figcaption>
    </figure>
  );
}

function Facts({ project }: { project: Project }) {
  return (
    <div className="text-[0.875rem] leading-relaxed text-muted">
      <p>
        {project.status && <span className="text-fg">{project.status}. </span>}
        {project.year}
      </p>
      <p className="mt-1">{project.role}</p>
      <p className="mt-1">{project.tools.join(", ")}</p>
    </div>
  );
}

// Projects with pictures come first and get the width. The rest are a ruled
// list with the same facts, so nothing hides behind a click.
export default function Projects() {
  const shown = projects.filter((p) => p.images?.length);
  const listed = projects.filter((p) => !p.images?.length);

  return (
    <Section id="projects" title="More things I've built" roomy>
      <div className="mt-12 space-y-20 sm:mt-16 sm:space-y-28">
        {shown.map((project, i) => {
          const [first, second] = project.images!;
          const flip = i % 2 === 1;
          return (
            <article key={project.title}>
              <div className="grid items-end gap-x-6 gap-y-6 lg:grid-cols-12">
                <Picture image={first} sizes="(min-width: 64rem) 46rem, 100vw" className={`lg:col-span-8 ${flip ? "lg:order-2" : ""}`} />
                {second && <Picture image={second} sizes="(min-width: 64rem) 23rem, 100vw" className={`lg:col-span-4 ${flip ? "lg:order-1" : ""}`} />}
              </div>
              <div className="mt-7 grid gap-x-6 gap-y-4 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <h3 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.015em] sm:text-[1.875rem]">{project.title}</h3>
                  <p className="mt-3 max-w-[38rem] text-[1.125rem] leading-relaxed text-subtle">{project.text}</p>
                  {project.link && (
                    <a href={project.link.href} className="link mt-3 inline-block py-2">
                      {project.link.label}
                    </a>
                  )}
                </div>
                <div className="lg:col-span-4 lg:pt-2">
                  <Facts project={project} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {listed.length > 0 && (
        <div className="mt-20 divide-y divide-line border-y border-line sm:mt-28">
          {listed.map((project) => (
            <article key={project.title} className="grid gap-x-6 gap-y-4 py-9 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h3 className="text-[1.375rem] font-semibold leading-snug tracking-[-0.01em]">{project.title}</h3>
                <p className="mt-2 max-w-[38rem] leading-relaxed text-subtle">{project.text}</p>
              </div>
              <div className="lg:col-span-4 lg:pt-1.5">
                <Facts project={project} />
              </div>
            </article>
          ))}
        </div>
      )}
    </Section>
  );
}
