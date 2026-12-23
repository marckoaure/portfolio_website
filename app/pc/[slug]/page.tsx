import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  if (!software.some((p) => p.slug === slug)) notFound();
  return null; // the layout opens the window
}
