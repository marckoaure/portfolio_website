import type { Metadata } from "next";
import PcWindow from "@/components/PcWindow";
import { software } from "@/data/projects";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta("Software projects", "Web systems, a chat bot and small tools, on a retro PC.", "/pc");

export default function PcPage() {
  return <PcWindow project={software[0]} />;
}
