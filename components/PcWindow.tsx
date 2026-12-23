import Image from "next/image";
import type { Software } from "@/data/projects";

export default function PcWindow({ project }: { project: Software }) {
  const { title, text, year, role, tools, status, image } = project;
  return (
    <article key={project.slug} className="pc-win">
      <h1 className="pixel">{title}</h1>
      <div className="pc-in">
        <p className="pc-lead">{text}</p>
        <dl>
          {status && (
            <div>
              <dt>Status</dt>
              <dd>{status}</dd>
            </div>
          )}
          <div>
            <dt>Year</dt>
            <dd>{year}</dd>
          </div>
          <div>
            <dt>My role</dt>
            <dd>{role}</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>{tools.join(", ")}</dd>
          </div>
        </dl>
        {image && (
          <figure>
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 64rem) 48rem, 100vw" />
            <figcaption>{image.caption}</figcaption>
          </figure>
        )}
      </div>
    </article>
  );
}
