import Image from "next/image";
import Link from "next/link";
import Sprite from "./Sprite";
import { hardware, type Hardware, type ProjectImage } from "@/data/projects";

export function BackToBench() {
  return (
    <Link href="/" className="btn btn-solid fixed left-4 top-4 z-[60]">
      Back<span className="max-sm:sr-only">&nbsp;to the bench</span>
    </Link>
  );
}

export function Picture({ image, sizes, preload }: { image: ProjectImage; sizes: string; preload?: boolean }) {
  return (
    <figure>
      <div className="frame">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} preload={preload} />
      </div>
      <figcaption className="mt-2 text-[0.875rem] text-muted">{image.caption}</figcaption>
    </figure>
  );
}

export function Facts({ project }: { project: Pick<Hardware, "year" | "role" | "tools"> }) {
  const rows = [
    ["Year", project.year],
    ["My role", project.role],
    ["Built with", project.tools.join(", ")],
  ];
  return (
    <dl className="grid gap-x-10 gap-y-4 border-y-2 border-line py-6 sm:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[0.875rem] text-muted">{label}</dt>
          <dd className="mt-0.5 leading-snug">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// The other things on the bench, so a project page is never a dead end.
export function NextOnBench({ slug }: { slug: string }) {
  return (
    <nav aria-label="More projects" className="shell border-t-2 border-line py-16">
      <div className="inner">
        <h2 className="pixel text-[2.25rem]">Also on the bench</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ...hardware.filter((p) => p.slug !== slug).map((p) => ({ href: `/projects/${p.slug}`, icon: p.icon as string, title: p.title, short: p.short })),
            { href: "/pc", icon: "pc", title: "My PC", short: "Software projects" },
          ].map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="row h-full border-2 border-line px-4">
                <Sprite name={`icon-${p.icon}`} />
                <span>
                  <span className="pixel block text-[1.75rem]">{p.title}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-snug text-muted">{p.short}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
