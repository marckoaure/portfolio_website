import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { hardware, software } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...hardware.map((p) => `/projects/${p.slug}`), "/pc", ...software.map((p) => `/pc/${p.slug}`)];
  return paths.map((path) => ({ url: `${profile.siteUrl}${path}`, lastModified: new Date(), changeFrequency: "monthly", priority: path ? 0.7 : 1 }));
}
