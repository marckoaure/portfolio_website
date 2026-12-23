import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import { BackToBench, Facts, NextOnBench, Picture } from "@/components/ProjectParts";
import { hardware } from "@/data/projects";
import { pageMeta } from "@/lib/pageMeta";

// The music player has its own page next to this one.
const pages = hardware.filter((p) => p.slug !== "music-player");

export const dynamicParams = false;
export const generateStaticParams = () => pages.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = pages.find((q) => q.slug === slug);
  return p ? pageMeta(p.title, p.text, `/projects/${slug}`) : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = pages.find((p) => p.slug === slug);
  if (!project) notFound();
  const [first, ...others] = project.images;

  return (
    <div className="solo flex min-h-svh flex-col">
      <BackToBench />
      <main id="main" className="page-in">
        <div className="shell pb-20 pt-28 sm:pt-32">
          <div className="inner">
            <h1 className="pixel text-[clamp(3.25rem,9vw,7.5rem)]">{project.title}</h1>
            <p className="mt-6 max-w-[40rem] text-[1.25rem] leading-snug text-subtle sm:text-[1.5rem]">{project.text}</p>
            <div className="mt-10">
              <Facts project={project} />
            </div>
            <div className="mt-10">
              <Picture image={first} sizes="(min-width: 80rem) 72rem, 100vw" preload />
            </div>
            <div className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-12">
              <div className="space-y-12 lg:col-span-6">
                {project.parts.map((part) => (
                  <section key={part.title}>
                    <h2 className="pixel text-[2.25rem] sm:text-[2.5rem]">{part.title}</h2>
                    <p className="mt-3 max-w-[36rem] text-[1.125rem] leading-relaxed text-subtle">{part.text}</p>
                  </section>
                ))}
              </div>
              <div className="space-y-10 lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
                {others.map((image) => (
                  <Picture key={image.src} image={image} sizes="(min-width: 64rem) 34rem, 100vw" />
                ))}
              </div>
            </div>
          </div>
        </div>
        <NextOnBench slug={slug} />
      </main>
      <Footer />
    </div>
  );
}
