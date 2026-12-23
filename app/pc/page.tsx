import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta("Software projects", "Web systems, a chat bot and small tools, on a retro PC.", "/pc");

export default function PcPage() {
  return null; // just the desktop, drawn by the layout
}
