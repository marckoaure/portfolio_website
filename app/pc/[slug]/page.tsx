import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PcWindow from "@/components/PcWindow";
import { software } from "@/data/projects";
import { pageMeta } from "@/lib/pageMeta";

export const dynamicParams = false;
export const generateStaticParams = () => software.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/pc/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = software.find((q) => q.slug === slug);
  return p ? pageMeta(p.title, p.text, `/pc/${slug}`) : {};
}

export default async function PcProject({ params }: PageProps<"/pc/[slug]">) {
  const { slug } = await params;
  const project = software.find((p) => p.slug === slug);
  if (!project) notFound();
  return <PcWindow project={project} />;
}
